# Backend guide: document-scoped AI Analyst chat

Goal: when the user has a document open on the **Document Viewer & AI Analyst** page, the AI answers
**only from that document**. When no document is given, the chat keeps working exactly as it does today
(whole property, all documents).

This guide is written without access to the backend code. Step 0 tells you what to look up first;
later steps refer to those findings by name (`<ChatView>`, `<DocumentModel>`, etc.). It assumes
Django + Django REST Framework, which matches the API shape the frontend sees
(`/api/...`, `/media/...` file URLs, DRF-style pagination, port 8000).

---

## The contract the frontend will use

Everything below exists to deliver this. Keep it exactly, so the frontend change is small.

### `POST /api/properties/<property_id>/chat/` (send message)

Request body — `document_id` is new and **optional**:

```json
{
  "message": "Summarize this document",
  "session_id": 12,
  "document_id": 34
}
```

Response — same wrapper as today, with `document_id` echoed back (`null` when the answer used the
whole property):

```json
{
  "success": true,
  "statusCode": 200,
  "message": "...",
  "data": {
    "session_id": 12,
    "reply": "...",
    "document_id": 34
  }
}
```

Errors (same wrapped format and wording style as the existing errors):

| Case | Status | message |
|---|---|---|
| `document_id` not an integer | 400 | `"document_id must be an integer."` |
| Document does not exist, or belongs to another property | 404 | `"Document not found for this property."` |
| Document has no extractable text | 422 | `"This document has no readable text to analyze."` |
| Everything else | unchanged | unchanged |

Do **not** return 403 for a document of another property: 404 avoids revealing that the document exists.

### `GET /api/properties/<property_id>/files/` (document list)

Every item **must** include the document's real primary key as `id`, and that id must be the same id
accepted as `document_id` above. (The frontend currently falls back to `index + 1` when `id` is
missing, which would silently point at the wrong document.)

### Optional extras (do them if cheap)

- `POST /api/properties/<id>/chat/sessions/` accepts optional `document_id` and stores it on the session.
- `GET /api/properties/<id>/chat/sessions/` returns `document_id` per session and accepts
  `?document_id=34` to filter.
- `GET /api/properties/<id>/chat/sessions/<session_id>/` returns `document_id` per message.

---

## Step 0 — Find these in the backend first

Search the backend and write down the answers; every later step depends on them.

1. **`<ChatView>`** — the view handling `POST /api/properties/<property_id>/chat/`.
   Search the URL confs for `chat/` and follow it to the view.
2. **`<ChatSerializer>`** — the serializer (or manual parsing) that reads `message` and `session_id`.
3. **`<DocumentModel>`** — the model behind `/api/properties/<id>/files/` and `/documents/`.
   Note its name, its FK to the property, its file field, and whether it stores extracted text
   (e.g. `extracted_text`, `content`, `text`).
   - Check whether `/files/` and `/documents/` use the **same** model. If not, decide which one the
     AI uses and make `/files/` return that model's ids.
4. **`<ContextBuilder>`** — the function that gathers document content for the LLM.
   Follow the code from `<ChatView>` to the LLM call. It will be one of these patterns:
   - **A. Full text:** loops over the property's documents and concatenates their text into the prompt.
   - **B. Retrieval (RAG):** embeds the question and searches a vector store
     (pgvector, Chroma, Pinecone, FAISS, Qdrant, ...) for chunks of the property's documents.
   - **C. Provider files:** uploads files to the LLM provider (OpenAI Assistants/vector stores,
     file IDs, etc.) and passes those references.
5. **`<ChatSession>` / `<ChatMessage>`** models and the access check used for lenders
   (the "no active loan request → 404" rule). Note where that check happens; you will reuse it.
6. The **test setup** (pytest or Django `TestCase`, existing chat tests, how the LLM is mocked).

---

## Step 1 — Model changes (migration)

Store which document a message (and optionally a session) was about. Nullable, so existing rows are
untouched and property-wide chat keeps working.

```python
# in the chat app's models.py
class ChatMessage(models.Model):
    ...
    document = models.ForeignKey(
        "<app_label>.<DocumentModel>",
        null=True, blank=True,
        on_delete=models.SET_NULL,
        related_name="chat_messages",
    )

class ChatSession(models.Model):   # optional, only if you do the session extras
    ...
    document = models.ForeignKey(
        "<app_label>.<DocumentModel>",
        null=True, blank=True,
        on_delete=models.SET_NULL,
        related_name="chat_sessions",
    )
```

```bash
python manage.py makemigrations
python manage.py migrate
```

`SET_NULL` means deleting a document keeps the chat history; those messages just lose the link.

---

## Step 2 — Accept and validate `document_id`

In `<ChatSerializer>` (or the view's manual parsing) add the optional field:

```python
class SendMessageSerializer(serializers.Serializer):
    message = serializers.CharField()
    session_id = serializers.IntegerField(required=False)
    document_id = serializers.IntegerField(required=False, allow_null=True)
```

In `<ChatView>`, **after** the existing property lookup and lender access check (do not move or
weaken those), resolve the document scoped to the property in a single query:

```python
document = None
document_id = serializer.validated_data.get("document_id")
if document_id is not None:
    document = (
        <DocumentModel>.objects
        .filter(pk=document_id, property=property_obj)   # use the real FK field name
        .first()
    )
    if document is None:
        return error_response(404, "Document not found for this property.")
```

Use the project's existing helper for the `{success, statusCode, message, data, errors}` wrapper;
don't hand-build a new format.

Why filter by property in the same query: it guarantees a user can't pass the id of a document from a
property they can't access. The property check you already have is what enforces access; this ties the
document to it.

---

## Step 3 — Restrict the AI context to that document

Change `<ContextBuilder>` to take an optional document and apply it as a filter. Implement the branch
that matches the pattern you found in Step 0.4.

Give it this signature so the view stays simple:

```python
def build_context(property_obj, question, document=None) -> str: ...
```

### A. Full-text concatenation

```python
docs = <DocumentModel>.objects.filter(property=property_obj)
if document is not None:
    docs = docs.filter(pk=document.pk)
```

Then build the text exactly as today. If a single document is larger than the model's context budget,
don't silently cut the middle: either keep the existing truncation rule or fall back to retrieval
within that document (pattern B with the document filter).

### B. Retrieval (RAG)

Every stored chunk must carry the document id. Check how chunks are saved:

- If chunks already store `document_id` (DB column or vector-store metadata), just add the filter.
- If they only store `property_id`, add `document_id` to the chunk model/metadata **and re-index
  existing documents** (write a management command that re-embeds or backfills metadata). Without
  this, the filter returns nothing.

Filter examples:

```python
# pgvector / Django ORM chunk table
chunks = DocumentChunk.objects.filter(document__property=property_obj)
if document is not None:
    chunks = chunks.filter(document=document)
chunks = chunks.order_by(CosineDistance("embedding", query_vec))[:top_k]

# Chroma
where = {"property_id": property_obj.pk}
if document is not None:
    where = {"$and": [{"property_id": property_obj.pk}, {"document_id": document.pk}]}
results = collection.query(query_embeddings=[query_vec], n_results=top_k, where=where)

# Pinecone
flt = {"property_id": {"$eq": property_obj.pk}}
if document is not None:
    flt["document_id"] = {"$eq": document.pk}
index.query(vector=query_vec, top_k=top_k, filter=flt, include_metadata=True)

# Qdrant
must = [FieldCondition(key="property_id", match=MatchValue(value=property_obj.pk))]
if document is not None:
    must.append(FieldCondition(key="document_id", match=MatchValue(value=document.pk)))
client.search(collection_name=..., query_vector=query_vec, query_filter=Filter(must=must), limit=top_k)
```

For a scoped question like "Summarize this document", plain similarity search returns only a few
chunks. When `document` is set, consider raising `top_k`, or, if the whole document fits the context
budget, sending all of its chunks in order (`order_by("chunk_index")`) instead of searching.

### C. Provider-side files (e.g. OpenAI file IDs / vector stores)

Pass only that document's provider file id instead of the property's full list:

```python
file_ids = property_file_ids(property_obj)
if document is not None:
    file_ids = [document.provider_file_id]   # use the real field name
```

If the provider uses a vector store per property, use a metadata/attribute filter on the document if
the provider supports it; otherwise create or reuse a single-file vector store for that document.

### Empty document

If the document has no extracted text and no chunks (e.g. a scanned PDF never OCR'd), return the 422
from the contract instead of calling the LLM, so the AI doesn't invent an answer.

---

## Step 4 — Tell the model what it is looking at

Add the scope to the system prompt (or whatever instruction block the builder already produces).
Only when `document` is set:

```python
if document is not None:
    scope = (
        f'You are answering questions about one document: "{document_display_name(document)}" '
        f"for the property \"{property_obj.property_name}\". "
        "Answer only from this document's content provided below. "
        "If the answer is not in this document, say so plainly instead of using outside knowledge "
        "or other documents."
    )
else:
    scope = <existing property-wide instructions>
```

`document_display_name` should return the same name the frontend shows (original file name, without
the storage path).

Conversation history: keep sending prior messages for context as today. If the user switches documents
mid-session, history from another document can leak into answers; the simplest guard is that the
frontend starts a new session when the document changes (it will), and the scope instruction above
says to answer only from the current document.

---

## Step 5 — Save and return it

When saving the user message and the assistant reply, set `document=document` on both.
If the session was just auto-created and you added `ChatSession.document`, set it too.

Add `"document_id": document.pk if document else None` to the response `data`.

If you did the optional session extras: add `document_id` to the session and message serializers
(`serializers.PrimaryKeyRelatedField(source="document", read_only=True)`), accept it on session
create (validated with the same property-scoped query as Step 2), and support
`?document_id=` on the session list with `.filter(document_id=...)`.

---

## Step 6 — Tests

Mock the LLM client the way existing chat tests do, and assert on the **context that was passed to it**.

1. **No `document_id`** → same behavior as before; context includes text from all of the property's
   documents; response `document_id` is `null`.
2. **Valid `document_id`** → context contains only that document's text (assert another document's
   unique marker string is absent); response echoes the id; saved messages have `document` set.
3. **`document_id` of another property** → 404 `"Document not found for this property."`; LLM not called.
4. **Non-existent `document_id`** → 404; LLM not called.
5. **Non-integer `document_id`** → 400.
6. **Lender without an active loan request** → still the existing 404, even with a valid `document_id`
   (access check runs first).
7. **Document with no text** → 422; LLM not called.
8. **RAG only:** chunks from another document of the same property are not retrieved when
   `document_id` is set.
9. **Files endpoint:** every item in `/api/properties/<id>/files/` has an `id` equal to the
   `<DocumentModel>` primary key.

Run the full existing test suite too; property-wide chat must be unchanged.

---

## Step 7 — Manual check

```bash
# property-wide (unchanged)
curl -X POST http://127.0.0.1:8000/api/properties/9/chat/ \
  -H "Authorization: Bearer <token>" -H "Content-Type: application/json" \
  -d '{"message": "List all documents you can see"}'

# scoped
curl -X POST http://127.0.0.1:8000/api/properties/9/chat/ \
  -H "Authorization: Bearer <token>" -H "Content-Type: application/json" \
  -d '{"message": "Summarize this document", "document_id": <id from /files/>}'
```

The scoped reply should mention only that file's content, and `data.document_id` should match.

---

## What to report back to the frontend session

When done, note:

- That `document_id` is accepted on `POST .../chat/` and echoed in the response.
- Whether session create/list and message history return `document_id` (the optional extras).
- The exact 404/422 messages, if you changed the wording.
- Confirmation that `/files/` returns real ids matching `document_id`.

Frontend follow-up (in this repo, not the backend): pass the selected document's id from
`PropertyAIChat.tsx` through `sendPropertyMessage` in `propertyChatApi.ts`, start a new chat session
when the selected document changes, and show "Chatting about: <file name>" in the AI Analyst panel.
