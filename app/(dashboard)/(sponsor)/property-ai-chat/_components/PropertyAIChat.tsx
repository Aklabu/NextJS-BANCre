"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { FileText } from "lucide-react";
import Preview from "../../analytics/_components/Preview";
import { fetchPropertyDocuments } from "../../analytics/_api/analytics-api";
import type { DocviewDocument } from "../../analytics/_components/docview-types";
import { 
  getProperties, 
  PropertyItem, 
  createChatSession, 
  sendPropertyMessage,
  getSessionMessages,
  ChatSession 
} from "../propertyChatApi";
import { toast } from "sonner";
import PreviousSessionsModal from "./PreviousSessionsModal";

type Property = PropertyItem;

const SUGGESTED_PROMPTS = [
  "Summarize this document",
  "What are the key risks?",
  "List the important dates",
];

type Message = {
  id: string;
  sender: "user" | "assistant";
  content: string;
};

export default function PropertyAIChat() {
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(
    null
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputMessage, setInputMessage] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalCount, setTotalCount] = useState(0);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [documents, setDocuments] = useState<DocviewDocument[]>([]);
  const [documentsLoading, setDocumentsLoading] = useState(false);
  const [selectedDocument, setSelectedDocument] = useState<DocviewDocument | null>(null);
  const [currentSessionId, setCurrentSessionId] = useState<number | null>(null);
  const [isPreviousSessionsModalOpen, setIsPreviousSessionsModalOpen] = useState(false);
  const searchBoxRef = useRef<HTMLDivElement>(null);

  // Fetch all properties once (used as the search source)
  const fetchAllProperties = useCallback(async () => {
    try {
      setLoading(true);
      const all: Property[] = [];
      let page = 1;
      // Walk all pages so search covers every property
      while (true) {
        const response = await getProperties(page, 100);
        all.push(...response.results);
        setTotalCount(response.count);
        if (!response.next || response.results.length === 0) break;
        page += 1;
      }
      setProperties(all);
    } catch (error: any) {
      console.error("Failed to fetch properties:", error);
      toast.error(error?.response?.data?.message || "Failed to load properties");
      setProperties([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAllProperties();
  }, [fetchAllProperties]);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  // Load documents for the selected property
  useEffect(() => {
    setSelectedDocument(null);
    if (!selectedProperty) {
      setDocuments([]);
      return;
    }
    let cancelled = false;
    setDocumentsLoading(true);
    fetchPropertyDocuments(selectedProperty.id)
      .then((docs) => {
        if (!cancelled) {
          setDocuments(docs);
          setSelectedDocument(docs[0] ?? null);
        }
      })
      .catch((error) => {
        console.error("Failed to fetch property documents:", error);
        if (!cancelled) {
          setDocuments([]);
          toast.error("Failed to load property documents");
        }
      })
      .finally(() => {
        if (!cancelled) setDocumentsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [selectedProperty]);

  const handlePropertySelect = (property: Property) => {
    setSelectedProperty(property);
    setSearchQuery("");
    setIsDropdownOpen(false);
    // Reset chat when switching properties
    setMessages([]);
    setCurrentSessionId(null);
  };

  const handleNewChat = async () => {
    if (!selectedProperty) {
      toast.error("Please select a property first");
      return;
    }

    try {
      // Create a new chat session for the selected property
      const session = await createChatSession(selectedProperty.id, "New Chat");
      setCurrentSessionId(session.id);
      setMessages([]);
      toast.success("New chat session created");
      
      console.log("New chat session created:", session);
    } catch (error: any) {
      console.error("Failed to create new chat:", error);
      
      // Provide specific error messages
      let errorMessage = "Failed to create new chat";
      
      if (error?.response?.status === 404) {
        errorMessage = error?.response?.data?.message || "Property not available or no active loan requests";
      } else if (error?.response?.data?.message) {
        errorMessage = error.response.data.message;
      }
      
      toast.error(errorMessage);
    }
  };

  const handleSelectSession = async (session: ChatSession) => {
    setCurrentSessionId(session.id);
    setMessages([]);
    
    if (!selectedProperty) return;

    try {
      // Load message history for this session
      const sessionMessages = await getSessionMessages(
        selectedProperty.id,
        session.id
      );

      // Convert API messages to component message format
      const formattedMessages: Message[] = sessionMessages.map((msg) => ({
        id: msg.id.toString(),
        sender: msg.role,
        content: msg.content,
      }));

      setMessages(formattedMessages);
      toast.success(`Loaded session: ${session.title}`);
      console.log("Loaded messages:", formattedMessages);
    } catch (error: any) {
      console.error("Failed to load session messages:", error);
      
      // Provide specific error messages
      let errorMessage = "Failed to load session messages";
      
      if (error?.response?.status === 403) {
        errorMessage = "You do not have permission to access this chat session";
      } else if (error?.response?.status === 404) {
        errorMessage = error?.response?.data?.message || "Session not found or property not accessible";
      } else if (error?.response?.data?.message) {
        errorMessage = error.response.data.message;
      }
      
      toast.error(errorMessage);
    }
  };

  const handleOpenPreviousSessions = () => {
    if (!selectedProperty) {
      toast.error("Please select a property first");
      return;
    }
    setIsPreviousSessionsModalOpen(true);
  };

  const handleDownloadDocument = (doc: DocviewDocument) => {
    if (doc.file_url) window.open(doc.file_url, "_blank", "noopener,noreferrer");
  };

  const handleSendMessage = async (overrideText?: string) => {
    const text = (overrideText ?? inputMessage).trim();
    if (!text || !selectedProperty || isTyping) return;
    const inputMessageText = text;

    const userMessage: Message = {
      id: Date.now().toString(),
      sender: "user",
      content: inputMessageText,
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputMessage("");
    setIsTyping(true);

    try {
      // Send message to API
      const response = await sendPropertyMessage(
        selectedProperty.id,
        inputMessageText,
        currentSessionId || undefined
      );

      console.log("Full API response:", response);

      // Update session ID if this was the first message
      if (!currentSessionId) {
        setCurrentSessionId(response.session_id);
      }

      // Check if reply exists and is not empty
      if (!response.reply || response.reply.trim() === "") {
        console.warn("Received empty reply from API");
        toast.warning("No response received from AI. Please try again.");
        setIsTyping(false);
        return;
      }

      // Add AI response to messages
      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        sender: "assistant",
        content: response.reply,
      };

      setMessages((prev) => [...prev, aiMessage]);
      console.log("Message sent successfully:", response);
    } catch (error: any) {
      console.error("Failed to send message:", error);
      
      // Provide specific error messages based on status code
      let errorMessage = "Failed to send message";
      
      if (error?.response?.status === 503) {
        errorMessage = "Backend service is unavailable. Please ensure the API server is running.";
      } else if (error?.response?.status === 401) {
        errorMessage = "Authentication failed. Please sign in again.";
      } else if (error?.response?.status === 404) {
        errorMessage = "Property or endpoint not found.";
      } else if (error?.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error?.message) {
        errorMessage = error.message;
      }
      
      toast.error(errorMessage);
      
      // Remove the user message if sending failed
      setMessages((prev) => prev.filter((msg) => msg.id !== userMessage.id));
    } finally {
      setIsTyping(false);
    }
  };

  const trimmedQuery = searchQuery.trim().toLowerCase();
  const filteredProperties = trimmedQuery
    ? (properties || []).filter(
        (property) =>
          property.property_name?.toLowerCase().includes(trimmedQuery) ||
          property.property_address?.toLowerCase().includes(trimmedQuery)
      )
    : [];

  const getDocumentName = (doc: DocviewDocument) => {
    if (doc.name) return doc.name;
    try {
      const path = new URL(doc.file_url).pathname;
      return decodeURIComponent(path.split("/").pop() || "") || `Document #${doc.id}`;
    } catch {
      return doc.file_url.split("/").pop()?.split("?")[0] || `Document #${doc.id}`;
    }
  };

  return (
    <div className="flex h-[calc(100vh-120px)] flex-col bg-[#F3F4F6]">
      {/* Page Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <h1 className="text-xl font-bold text-gray-900">Document Viewer &amp; AI Analyst</h1>
        <p className="text-xs text-gray-600 mt-0.5">
          Review documents and get AI-powered insights
        </p>
      </div>

      <div className="flex flex-1 min-h-0 gap-3 p-3">
      {/* Left Sidebar - Properties & Documents */}
      <div className="w-[250px] shrink-0 bg-white rounded-lg shadow-sm flex flex-col min-h-0">
        <div className="px-5 pt-5 pb-3 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900 mb-0.5">
            Your properties
          </h2>
          <p className="text-sm text-gray-500">{totalCount} total</p>
        </div>

        {/* Search */}
        <div className="p-4 border-b border-gray-200">
          <div ref={searchBoxRef} className="relative">
            <input
              type="text"
              placeholder="Search properties..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setIsDropdownOpen(e.target.value.trim().length > 0);
              }}
              onFocus={() => setIsDropdownOpen(searchQuery.trim().length > 0)}
              onKeyDown={(e) => {
                if (e.key === "Escape") setIsDropdownOpen(false);
                if (e.key === "Enter" && filteredProperties.length > 0) {
                  handlePropertySelect(filteredProperties[0]);
                }
              }}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />

            {isDropdownOpen && (
              <div className="absolute left-0 right-0 top-full z-20 mt-1 max-h-72 overflow-y-auto rounded-lg border border-gray-200 bg-white shadow-lg">
                {loading ? (
                  <p className="px-4 py-3 text-sm text-gray-500">Loading properties...</p>
                ) : filteredProperties.length === 0 ? (
                  <p className="px-4 py-3 text-sm text-gray-500">No properties found</p>
                ) : (
                  filteredProperties.map((property) => (
                    <button
                      type="button"
                      key={property.id}
                      onClick={() => handlePropertySelect(property)}
                      className={`block w-full px-4 py-2.5 text-left hover:bg-gray-50 border-b border-gray-100 last:border-b-0 ${
                        selectedProperty?.id === property.id ? "bg-blue-50" : ""
                      }`}
                    >
                      <span className="block truncate text-sm font-medium text-gray-900">
                        {property.property_name}
                      </span>
                      <span className="block truncate text-xs text-gray-500">
                        {property.property_address}
                      </span>
                    </button>
                  ))
                )}
              </div>
            )}
          </div>
        </div>

        {/* Selected Property + Documents */}
        <div className="flex-1 overflow-y-auto">
          {selectedProperty ? (
            <>
              <div className="px-3 pt-4 pb-3 border-b border-gray-200">
                <h3 className="font-semibold text-sm text-gray-900 truncate">
                  {selectedProperty.property_name}
                </h3>
                <p className="text-xs text-gray-400 mt-1 line-clamp-2">
                  {selectedProperty.property_address}
                </p>
              </div>

              <div className="px-3 pt-3 pb-1">
                <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                  Documents{!documentsLoading && ` (${documents.length})`}
                </p>
              </div>

              {documentsLoading ? (
                <p className="px-3 py-4 text-sm text-gray-500">Loading documents...</p>
              ) : documents.length === 0 ? (
                <p className="px-3 py-4 text-sm text-gray-500">No documents for this property</p>
              ) : (
                <ul className="pb-2">
                  {documents.map((doc) => (
                    <li key={doc.id}>
                      <button
                        type="button"
                        onClick={() => setSelectedDocument(doc)}
                        className={`flex w-full items-center gap-2.5 px-3 py-2.5 text-left transition-colors ${
                          selectedDocument?.id === doc.id ? "bg-blue-50" : "hover:bg-gray-50"
                        }`}
                      >
                        <FileText size={14} className="shrink-0 text-blue-600" />
                        <span className="truncate text-xs text-gray-800" title={getDocumentName(doc)}>
                          {getDocumentName(doc)}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </>
          ) : (
            <div className="flex items-center justify-center py-8 px-4 text-center">
              <p className="text-sm text-gray-500">
                Search and select a property to see its documents
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Middle - Document Preview */}
      <div className="flex-1 min-w-0 bg-white rounded-lg shadow-sm p-3 flex flex-col min-h-0">
        <Preview
          document={selectedDocument}
          propertyId={selectedProperty?.id ?? null}
          propertyName={selectedProperty?.property_name ?? ""}
          loading={documentsLoading}
          onDownloadDocument={handleDownloadDocument}
          showInfoHeader={false}
          fillParent
        />
      </div>

      {/* Right - AI Analyst */}
      <div className="w-[270px] shrink-0 bg-white rounded-lg shadow-sm flex flex-col min-h-0">
        <div className="px-3 pt-3 pb-2">
          <h2 className="text-sm font-semibold text-gray-900">AI Analyst</h2>
          <p className="text-xs text-gray-500 mt-1">Ask questions about your documents.</p>
        </div>

        <div className="flex-1 overflow-y-auto px-3 pb-3 space-y-2">
          {messages.length === 0 && !isTyping ? (
            SUGGESTED_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                disabled={!selectedProperty}
                onClick={() => handleSendMessage(prompt)}
                className="block w-full rounded-lg border border-gray-200 px-3 py-2.5 text-left text-xs text-gray-800 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {prompt}
              </button>
            ))
          ) : (
            <>
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex ${message.sender === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[90%] px-3 py-2 rounded-lg text-xs whitespace-pre-wrap ${
                      message.sender === "user"
                        ? "bg-[#0D4DA5] text-white"
                        : "bg-gray-100 text-gray-900"
                    }`}
                  >
                    {message.content}
                  </div>
                </div>
              ))}
              {isTyping && (
                <div className="flex justify-start">
                  <div className="bg-gray-100 px-3 py-2 rounded-lg">
                    <p className="text-xs text-gray-600">Analyst is typing...</p>
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Input */}
        <div className="px-3 pb-3">
          <div className="flex gap-1.5">
            <input
              type="text"
              placeholder="Ask about the documents..."
              value={inputMessage}
              disabled={!selectedProperty}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleSendMessage();
              }}
              className="flex-1 min-w-0 px-3 py-2 border border-gray-300 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-50"
            />
            <button
              onClick={() => handleSendMessage()}
              disabled={!inputMessage.trim() || !selectedProperty || isTyping}
              className="px-3.5 py-2 bg-blue-600 text-white rounded-lg text-xs font-medium hover:bg-blue-700 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
            >
              Send
            </button>
          </div>
        </div>

        <div className="border-t border-gray-200 p-2">
          <button
            onClick={handleOpenPreviousSessions}
            className="w-full py-2 text-xs text-gray-600 hover:text-gray-900 transition-colors"
          >
            Previous chat sessions
          </button>
        </div>

        <div className="border-t border-gray-200 p-3">
          <button
            onClick={handleNewChat}
            className="w-full bg-[#0D4DA5] text-white py-2.5 rounded-lg text-xs font-semibold hover:bg-blue-700 transition-colors"
          >
            + New chat
          </button>
        </div>
      </div>
      </div>

      {/* Previous Sessions Modal */}
      {selectedProperty && (
        <PreviousSessionsModal
          isOpen={isPreviousSessionsModalOpen}
          onClose={() => setIsPreviousSessionsModalOpen(false)}
          propertyId={selectedProperty.id}
          propertyName={selectedProperty.property_name}
          onSelectSession={handleSelectSession}
        />
      )}
    </div>
  );
}
