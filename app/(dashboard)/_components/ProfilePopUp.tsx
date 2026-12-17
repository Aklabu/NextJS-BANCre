'use client'
import Button from "@/components/Button";
import { GoPerson } from "react-icons/go";
import {
    DialogClose,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import { BsBuildings } from "react-icons/bs";
import { FiShield } from "react-icons/fi";
import { useState, useRef, useCallback, useMemo, useEffect } from "react";
import ProfileAvatar, { getProfilePhotoUrl } from "./ProfileAvatar";
import ProfileInfo from "./ProfileInfo";
import ChangePassword, { CHANGE_PASSWORD_FORM_ID } from "./ChangePassword";
import CompanyInfo from "./CompanyInfo";
import { User } from "@/types/auth";
import api from "@/lib/apiClient";
import { toast } from "@/components/ui/notification";
import { useRouter } from "next/navigation";


const options = [
    { title: "Profile", icon: <GoPerson className="text-lg" /> },
    { title: "Company", icon: <BsBuildings className="text-lg" /> },
    { title: "Security", icon: <FiShield className="text-lg" /> }
]

const ProfilePopUp = ({ user }: { user: User | null }) => {
    const [selectedOption, setSelectedOption] = useState("Profile");
    const [loading, setLoading] = useState(false);
    const [passwordUpdating, setPasswordUpdating] = useState(false);
    const closeDialogRef = useRef<HTMLButtonElement>(null);
    const router = useRouter();


    // initialized from user so Save always has correct values regardless of active tab
    const [profileData, setProfileData] = useState<any>({
        first_name: user?.first_name || '',
        last_name: user?.last_name || '',
        profileFile: null,
        removePhoto: false,
    });

    const [companyData, setCompanyData] = useState({
        company_name: user?.company_information?.company_name || '',
        position: user?.company_information?.position || '',
        street_address: user?.company_information?.street_address || '',
        city: user?.company_information?.city || '',
        state: user?.company_information?.state || '',
        zip_code: user?.company_information?.zip_code || ''
    });



    const handleDataChange = useCallback((data: any) => {
        if (data?.profile) {
            setProfileData((prev: any) => ({
                ...prev,
                ...data.profile,
                // null clears a cancelled upload
                profileFile: data.profileFile ?? null,
                removePhoto: !!data.removePhoto,
            }));
        }
        if (data?.company) {
            setCompanyData((prev) => ({
                ...prev,
                ...data.company
            }));
        }
    }, []);

    // Keep a pending upload/removal when switching tabs (ProfileInfo remounts)
    const profileInfo = (
        <ProfileInfo
            key={user?.id}
            user={user}
            onDataChange={handleDataChange}
            pendingFile={profileData.profileFile}
            pendingRemove={profileData.removePhoto}
        />
    );

    let subsection;
    switch (selectedOption) {
        case "Profile":
            subsection = profileInfo
            break;
        case "Company":
            subsection = <CompanyInfo key={user?.id} user={user} onDataChange={handleDataChange} />
            break;
        case "Security":
            subsection = <ChangePassword onLoadingChange={setPasswordUpdating} />
            break;
        default:
            subsection = profileInfo
    }

    const handleUpdateProfile = async () => {
        try {
            setLoading(true);

            const formDataToSend = new FormData();

            // editable profile fields
            if (profileData.first_name) {
                formDataToSend.append('first_name', profileData.first_name);
            }

            if (profileData.last_name) {
                formDataToSend.append('last_name', profileData.last_name);
            }

            // company fields
            Object.entries(companyData).forEach(([key, value]) => {
                if (value) {
                    formDataToSend.append(key, value as string);
                }
            });

            if (profileData.profileFile instanceof File) {
                formDataToSend.append('profile_photo', profileData.profileFile);
            } else if (profileData.removePhoto) {
                // Empty value clears the photo (backend must accept an empty profile_photo)
                formDataToSend.append('profile_photo', '');
            }

            const response = await api.patch(`/api/accounts/profile/`, formDataToSend, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });


            if (response.status !== 200) {
                throw new Error(response.data?.message || 'Failed to update profile');
            }

            toast.success('Profile updated successfully!');

            setTimeout(() => {
                if (closeDialogRef.current) {
                    closeDialogRef.current.click();
                }
                router.refresh();
            }, 1500);

        } catch (err: any) {
            console.error('Error updating profile:', err);
            toast.error(err.response?.data?.message || 'Failed to update profile');
        } finally {
            setLoading(false);
        }
    }

    // Header photo follows pending changes: new upload > removed > saved photo
    const pendingPreview = useMemo(
        () => (profileData.profileFile instanceof File ? URL.createObjectURL(profileData.profileFile) : null),
        [profileData.profileFile]
    );
    useEffect(() => () => { if (pendingPreview) URL.revokeObjectURL(pendingPreview); }, [pendingPreview]);
    const imageSrc = pendingPreview ?? (profileData.removePhoto ? null : getProfilePhotoUrl(user?.profile_photo));

    return (
        <DialogContent aria-describedby="profile-description" className="w-full max-w-[calc(100%-2rem)] sm:max-w-[820px] h-[min(720px,calc(100vh-2rem))] flex flex-col gap-4 bg-white rounded-xl border-0 outline-0 p-0 overflow-hidden">
            <DialogHeader className="shrink-0 bg-[#0D4DA5] text-white p-3 lg:p-5 rounded-xl flex lg:flex-row items-center">
                <DialogTitle>
                    <ProfileAvatar
                        src={imageSrc}
                        className="h-12 w-12 lg:h-20 lg:w-20 ring-2 ring-white/70"
                        iconClassName="text-lg lg:text-2xl"
                        placeholderClassName="bg-white text-primary"
                    />
                </DialogTitle>
                <div>
                    <p className="text-xl">{profileData.first_name || user?.first_name} {profileData.last_name || user?.last_name}</p>
                    <p>{companyData.position || "position"} at {companyData.company_name || "company name"}</p>
                </div>
            </DialogHeader>
            <div className="px-2 lg:px-5 flex-1 min-h-0 flex flex-col">
                <div className={`self-start shrink-0 inline-flex items-center gap-1 md:gap-3 lg:gap-5 bg-[#ECECF0] rounded-full ${loading ? 'opacity-50 pointer-events-none' : ''}`}>
                    {options.map((option) => (
                        <div
                            onClick={() => !loading && setSelectedOption(option.title)}
                            key={option.title}
                            className={`flex flew-row items-center gap-1 ${!loading ? 'cursor-pointer' : 'cursor-not-allowed'} py-2 px-3 ${selectedOption === option.title && "bg-primary text-white px-2 py-1 rounded-full"}`}
                        >
                            <span>{option.icon}</span>
                            {option.title}
                        </div>
                    ))}
                </div>
                <div className={`flex-1 min-h-0 w-full overflow-y-auto ${loading ? 'opacity-50 pointer-events-none' : ''}`}>
                    {subsection}
                </div>

                {loading && (
                    <div className="shrink-0 text-center mt-3 p-3 bg-blue-50 rounded">
                        <p className="text-blue-600 text-sm font-medium">Processing your changes...</p>
                    </div>
                )}
            </div>

            <DialogFooter className="shrink-0 p-5">
                <DialogClose asChild>
                    <button ref={closeDialogRef} style={{ display: 'none' }} />
                </DialogClose>
                <DialogClose asChild disabled={loading || passwordUpdating}>
                    <Button text="Cancel" className="button-outline" isDisabled={loading || passwordUpdating} />
                </DialogClose>
                {selectedOption === "Security" ? (
                    // Submits the password form inside ChangePassword
                    <Button
                        text={passwordUpdating ? "Updating..." : "Update Password"}
                        type="submit"
                        form={CHANGE_PASSWORD_FORM_ID}
                        className="button-primary"
                        isDisabled={passwordUpdating}
                    />
                ) : (
                    <Button
                        text={loading ? "Processing..." : "Save Changes"}
                        onClick={handleUpdateProfile}
                        type="button"
                        className="button-primary"
                        isDisabled={loading}
                    />
                )}
            </DialogFooter>
        </DialogContent>
    );
};

export default ProfilePopUp;