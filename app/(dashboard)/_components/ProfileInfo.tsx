import { User } from '@/types/auth';
import { useRef, useState, useEffect } from 'react';
import { CiMail } from 'react-icons/ci';
import { FiPhone } from 'react-icons/fi';
import { MdOutlineFileUpload, MdEdit, MdDeleteOutline } from 'react-icons/md';
import ProfileAvatar, { getProfilePhotoUrl } from './ProfileAvatar';
import {
    sectionClass, sectionTitleClass, sectionSubtitleClass, fieldGridClass,
    labelClass, fieldBoxClass, inputClass, fieldIconClass, editButtonClass,
} from './profileFormStyles';

type ProfileInfoProps = {
    user: User | null;
    onDataChange?: (data: any) => void;
    /** A photo picked earlier but not saved yet (kept when switching tabs). */
    pendingFile?: File | null;
    /** The saved photo was marked for removal earlier (kept when switching tabs). */
    pendingRemove?: boolean;
};

const ProfileInfo = ({ user, onDataChange, pendingFile = null, pendingRemove = false }: ProfileInfoProps) => {
    const [selectedFile, setSelectedFile] = useState<File | null>(pendingFile);
    const [preview, setPreview] = useState<string | null>(() => (pendingFile ? URL.createObjectURL(pendingFile) : null));
    const [isEdit, setEdit] = useState<boolean>(false);
    const isMounted = useRef(false);
    const inputRef = useRef<HTMLInputElement | null>(null);

    // default values come from user prop
    const [formData, setFormData] = useState({
        first_name: user?.first_name || '',
        last_name: user?.last_name || '',
    });

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { id, value } = e.target;
        setFormData(prev => ({ ...prev, [id]: value }));
    };

    // The photo already saved on the account (if any)
    const savedPhotoUrl = getProfilePhotoUrl(user?.profile_photo);
    // true when the user asked to remove the saved photo (applied on Save)
    const [removePhoto, setRemovePhoto] = useState(pendingRemove);

    // What the avatar shows right now: new upload > saved photo (unless removed) > placeholder
    const displayedPhoto = preview ?? (removePhoto ? null : savedPhotoUrl);

    const handleImage = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        e.target.value = ''; // allow picking the same file again
        if (!file) return;
        setSelectedFile(file);
        setPreview(URL.createObjectURL(file));
        setRemovePhoto(false);
    };

    const handleRemovePhoto = () => {
        if (preview) {
            // Undo a new upload; fall back to the saved photo
            setPreview(null);
            setSelectedFile(null);
        } else {
            // Remove the saved photo on Save
            setRemovePhoto(true);
        }
    };

    // only sync to parent after user makes a change, not on initial mount
    useEffect(() => {
        if (!isMounted.current) {
            isMounted.current = true;
            return;
        }
        if (onDataChange) {
            onDataChange({ profile: formData, profileFile: selectedFile, removePhoto });
        }
    }, [formData, selectedFile, removePhoto]);

    return (
        <div className='py-4'>
            <section className={sectionClass(isEdit)}>
                <div className='mb-5 flex items-start justify-between gap-4'>
                    <div>
                        <h2 className={sectionTitleClass}>Personal Information</h2>
                        <p className={sectionSubtitleClass}>Your name and profile photo. Email and phone can&apos;t be changed here.</p>
                    </div>
                    <button
                        type='button'
                        onClick={() => setEdit(prev => !prev)}
                        title={isEdit ? 'Stop editing' : 'Edit'}
                        aria-label={isEdit ? 'Stop editing' : 'Edit personal information'}
                        className={editButtonClass(isEdit)}
                    >
                        <MdEdit className='text-base' />
                    </button>
                </div>

                {/* Photo */}
                <div className='mb-5 flex items-center gap-4'>
                    <ProfileAvatar src={displayedPhoto} className='h-14 w-14' iconClassName='text-xl' />
                    <div className='flex flex-col gap-1.5'>
                        <div className='flex flex-wrap items-center gap-2'>
                            <button
                                type='button'
                                onClick={() => inputRef.current?.click()}
                                className='inline-flex h-8 items-center gap-1.5 rounded-lg border border-gray-300 bg-white px-2.5 text-xs font-medium text-gray-700 hover:bg-gray-50'
                            >
                                <MdOutlineFileUpload className='text-sm' />
                                {displayedPhoto ? 'Change Photo' : 'Upload Photo'}
                            </button>
                            {displayedPhoto && (
                                <button
                                    type='button'
                                    onClick={handleRemovePhoto}
                                    className='inline-flex h-8 items-center gap-1 rounded-lg px-2.5 text-xs font-medium text-red-600 hover:bg-red-50'
                                >
                                    <MdDeleteOutline className='text-sm' />
                                    {preview ? 'Cancel upload' : 'Remove Photo'}
                                </button>
                            )}
                            {removePhoto && !preview && (
                                <button
                                    type='button'
                                    onClick={() => setRemovePhoto(false)}
                                    className='inline-flex h-8 items-center rounded-lg px-2.5 text-xs font-medium text-gray-600 hover:bg-gray-100'
                                >
                                    Undo
                                </button>
                            )}
                        </div>
                        <p className='text-xs text-gray-500'>
                            {removePhoto && !preview
                                ? 'Your photo will be removed when you save.'
                                : preview
                                    ? 'New photo will be saved when you click Save Changes.'
                                    : 'JPG or PNG, square images look best.'}
                        </p>
                        <input ref={inputRef} type="file" accept='image/*' className='hidden' onChange={handleImage} />
                    </div>
                </div>

                <form action="submit" className={fieldGridClass}>
                    <div>
                        <label htmlFor="first_name" className={labelClass}>First Name</label>
                        <div className={fieldBoxClass(!isEdit)}>
                            <input
                                type="text"
                                id='first_name'
                                placeholder='First name'
                                defaultValue={user?.first_name}
                                onChange={handleInputChange}
                                disabled={!isEdit}
                                className={inputClass}
                            />
                        </div>
                    </div>
                    <div>
                        <label htmlFor="last_name" className={labelClass}>Last Name</label>
                        <div className={fieldBoxClass(!isEdit)}>
                            <input
                                type="text"
                                id='last_name'
                                placeholder='Last name'
                                defaultValue={user?.last_name}
                                onChange={handleInputChange}
                                disabled={!isEdit}
                                className={inputClass}
                            />
                        </div>
                    </div>

                    {/* email and phone are read-only — shown from user prop directly */}
                    <div>
                        <span className={labelClass}>Email Address</span>
                        <div className={fieldBoxClass(true)}>
                            <CiMail className={fieldIconClass} />
                            <span className='truncate' title={user?.email}>{user?.email || 'email address'}</span>
                        </div>
                    </div>
                    <div>
                        <span className={labelClass}>Phone Number</span>
                        <div className={fieldBoxClass(true)}>
                            <FiPhone className={fieldIconClass} />
                            <span className='truncate'>{user?.phone || 'phone number'}</span>
                        </div>
                    </div>
                </form>
            </section>
        </div>
    );
};

export default ProfileInfo;