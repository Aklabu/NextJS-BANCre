
import { Eye, EyeOff, Shield } from 'lucide-react';
import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from "@/components/ui/notification";
import { changePassword, toggle2FA } from '@/services/auth/profileService';
import { useAuth } from '@/providers/AuthProvider';
import {
    sectionClass, sectionTitleClass, sectionSubtitleClass,
    labelClass, fieldBoxClass, inputClass, errorTextClass,
} from './profileFormStyles';

// Zod validation schema
const passwordSchema = z.object({
    currentPassword: z.string().min(1, 'Current password is required'),
    newPassword: z.string()
        .min(8, 'New password must be at least 8 characters')
        .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
        .regex(/[0-9]/, 'Password must contain at least one number')
        .regex(/[!@#$%^&*(),.?":{}|<>]/, 'Password must contain at least one special character'),
    confirmPassword: z.string(),
}).refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
}).refine((data) => data.currentPassword !== data.newPassword, {
    message: "New password must be different from current password",
    path: ["newPassword"],
});

type PasswordFormData = z.infer<typeof passwordSchema>;

/** id of the password form, so the modal footer's "Update Password" button can submit it. */
export const CHANGE_PASSWORD_FORM_ID = 'change-password-form';

const ChangePassword = ({ onLoadingChange }: { onLoadingChange?: (loading: boolean) => void }) => {
    const { user } = useAuth();
    const [showPasswordForCurrent, setShowPasswordForCurrent] = useState(false);
    const [showPasswordForNew, setShowPasswordForNew] = useState(false);
    const [showPasswordForConfirm, setShowPasswordForConfirm] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [is2FAEnabled, setIs2FAEnabled] = useState(user?.two_factor_enabled || false);
    const [is2FAToggling, setIs2FAToggling] = useState(false);

    // Let the modal footer show "Updating..." and disable its button
    useEffect(() => {
        onLoadingChange?.(isLoading);
    }, [isLoading, onLoadingChange]);

    const { register, handleSubmit, formState: { errors }, reset, setError } = useForm<PasswordFormData>({
        resolver: zodResolver(passwordSchema),
    });

    // Update 2FA state when user data changes
    useEffect(() => {
        if (user?.two_factor_enabled !== undefined) {
            setIs2FAEnabled(user.two_factor_enabled);
        }
    }, [user?.two_factor_enabled]);

    const handleChangePassword = async (data: PasswordFormData) => {
        try {
            setIsLoading(true);
            
            const response = await changePassword({
                current_password: data.currentPassword,
                new_password: data.newPassword,
                confirm_password: data.confirmPassword,
            });

            if (response.success) {
                toast.success(response.message || 'Password updated successfully!');
                reset();
            }
        } catch (error: any) {
            console.error('Error changing password:', error);
            
            // Handle specific error cases from backend
            if (error?.response?.status === 400) {
                const errorData = error.response.data;
                
                // Check if it's the "Current password is incorrect" error
                if (errorData?.message === "Current password is incorrect") {
                    setError('currentPassword', {
                        type: 'manual',
                        message: 'Current password is incorrect'
                    });
                    toast.error('Current password is incorrect');
                } 
                // Handle validation errors
                else if (errorData?.errors) {
                    const errors = errorData.errors;
                    
                    // Map backend errors to form fields
                    if (errors.current_password) {
                        setError('currentPassword', {
                            type: 'manual',
                            message: Array.isArray(errors.current_password) 
                                ? errors.current_password[0] 
                                : errors.current_password
                        });
                    }
                    
                    if (errors.new_password) {
                        const messages = Array.isArray(errors.new_password) 
                            ? errors.new_password.join(' ') 
                            : errors.new_password;
                        setError('newPassword', {
                            type: 'manual',
                            message: messages
                        });
                    }
                    
                    if (errors.confirm_password) {
                        setError('confirmPassword', {
                            type: 'manual',
                            message: Array.isArray(errors.confirm_password) 
                                ? errors.confirm_password[0] 
                                : errors.confirm_password
                        });
                    }
                    
                    toast.error(errorData.message || 'Validation failed');
                } else {
                    toast.error(errorData?.message || 'Failed to change password');
                }
            } else if (error?.response?.status === 401) {
                toast.error('Session expired. Please login again');
            } else {
                toast.error('Failed to change password. Please try again.');
            }
        } finally {
            setIsLoading(false);
        }
    }

    const handle2FAToggle = async () => {
        try {
            setIs2FAToggling(true);
            const newState = !is2FAEnabled;
            
            const response = await toggle2FA({
                enable_2fa: newState
            });

            if (response.success) {
                setIs2FAEnabled(response.data.two_factor_enabled);
                toast.success(response.message || `Two-factor authentication ${newState ? 'enabled' : 'disabled'} successfully`);
            }
        } catch (error: any) {
            console.error('Error toggling 2FA:', error);
            
            if (error?.response?.status === 400) {
                const errorData = error.response.data;
                toast.error(errorData?.message || 'Failed to toggle two-factor authentication');
            } else if (error?.response?.status === 401) {
                toast.error('Session expired. Please login again');
            } else {
                toast.error('Failed to toggle two-factor authentication. Please try again.');
            }
        } finally {
            setIs2FAToggling(false);
        }
    };

    return (
        <div className='flex flex-col gap-4 py-4'>
            {/* Two-Factor Authentication Section */}
            <section className={sectionClass(false)}>
                <div className='flex items-start justify-between gap-4'>
                    <div className='flex gap-3 flex-1'>
                        <div className='flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-primary'>
                            <Shield size={20} />
                        </div>
                        <div className='flex-1'>
                            <div className='flex flex-wrap items-center gap-2'>
                                <h2 className={sectionTitleClass}>
                                    Two-Factor Authentication
                                </h2>
                                <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium ${
                                    is2FAEnabled
                                        ? 'bg-green-100 text-green-700'
                                        : 'bg-gray-100 text-gray-600'
                                }`}>
                                    <span className={`w-1.5 h-1.5 rounded-full ${is2FAEnabled ? 'bg-green-500' : 'bg-gray-400'}`}></span>
                                    {is2FAEnabled ? 'Enabled' : 'Disabled'}
                                </span>
                            </div>
                            <p className={sectionSubtitleClass}>
                                Add an extra layer of security to your account. When enabled, you&apos;ll need to enter a verification code sent to your email each time you log in.
                            </p>
                        </div>
                    </div>
                    <button
                        type='button'
                        onClick={handle2FAToggle}
                        disabled={is2FAToggling}
                        role='switch'
                        aria-checked={is2FAEnabled}
                        aria-label='Two-factor authentication'
                        className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${
                            is2FAEnabled ? 'bg-primary' : 'bg-gray-300'
                        } ${is2FAToggling ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
                    >
                        <span
                            className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
                                is2FAEnabled ? 'translate-x-5' : 'translate-x-0.5'
                            }`}
                        />
                    </button>
                </div>
            </section>

            {/* Change Password Section */}
            <section className={sectionClass(false)}>
                <div className='mb-5'>
                    <h2 className={sectionTitleClass}>Change Password</h2>
                    <p className={sectionSubtitleClass}>Use at least 8 characters with an uppercase letter, a number and a special character.</p>
                </div>

                {/* Submitted by the "Update Password" button in the modal footer (ProfilePopUp) */}
                <form id={CHANGE_PASSWORD_FORM_ID} onSubmit={handleSubmit(handleChangePassword)} className='flex flex-col gap-4'>
                    {/* Row 1: current password on its own (same width as one column below) */}
                    <div className='grid grid-cols-1 sm:grid-cols-2 gap-x-5'>
                        <div>
                            <label htmlFor="currentPassword" className={labelClass}>Current Password</label>
                            <div className={fieldBoxClass(false)}>
                                <input
                                    type={showPasswordForCurrent ? "text" : "password"}
                                    id='currentPassword'
                                    placeholder='Enter current password'
                                    className={inputClass}
                                    {...register('currentPassword')}
                                />
                                <button
                                    type='button'
                                    onClick={() => setShowPasswordForCurrent(!showPasswordForCurrent)}
                                    aria-label={showPasswordForCurrent ? 'Hide password' : 'Show password'}
                                    className='shrink-0 text-gray-400 hover:text-gray-600'
                                >
                                    {showPasswordForCurrent ? <EyeOff size={16} /> : <Eye size={16} />}
                                </button>
                            </div>
                            {errors.currentPassword && <p className={errorTextClass}>{errors.currentPassword.message}</p>}
                        </div>
                    </div>

                    {/* Row 2: new + confirm side by side */}
                    <div className='grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-4 border-t border-gray-100 pt-4'>
                        <div>
                            <label htmlFor="newPassword" className={labelClass}>New Password</label>
                            <div className={fieldBoxClass(false)}>
                                <input
                                    type={showPasswordForNew ? "text" : "password"}
                                    id='newPassword'
                                    placeholder='Enter new password'
                                    className={inputClass}
                                    {...register('newPassword')}
                                />
                                <button
                                    type='button'
                                    onClick={() => setShowPasswordForNew(!showPasswordForNew)}
                                    aria-label={showPasswordForNew ? 'Hide password' : 'Show password'}
                                    className='shrink-0 text-gray-400 hover:text-gray-600'
                                >
                                    {showPasswordForNew ? <EyeOff size={16} /> : <Eye size={16} />}
                                </button>
                            </div>
                            {errors.newPassword && <p className={errorTextClass}>{errors.newPassword.message}</p>}
                        </div>

                        <div>
                            <label htmlFor="confirmPassword" className={labelClass}>Confirm New Password</label>
                            <div className={fieldBoxClass(false)}>
                                <input
                                    type={showPasswordForConfirm ? "text" : "password"}
                                    id='confirmPassword'
                                    placeholder='Confirm new password'
                                    className={inputClass}
                                    {...register('confirmPassword')}
                                />
                                <button
                                    type='button'
                                    onClick={() => setShowPasswordForConfirm(!showPasswordForConfirm)}
                                    aria-label={showPasswordForConfirm ? 'Hide password' : 'Show password'}
                                    className='shrink-0 text-gray-400 hover:text-gray-600'
                                >
                                    {showPasswordForConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
                                </button>
                            </div>
                            {errors.confirmPassword && <p className={errorTextClass}>{errors.confirmPassword.message}</p>}
                        </div>
                    </div>
                </form>
            </section>
        </div>
    );
};

export default ChangePassword;