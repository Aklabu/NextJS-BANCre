import { User } from '@/types/auth';
import { useState, useEffect, useRef } from 'react';
import { BsBuildings } from 'react-icons/bs';
import { CiLocationOn } from 'react-icons/ci';
import { MdEdit } from 'react-icons/md';
import {
    sectionClass, sectionTitleClass, sectionSubtitleClass, fieldGridClass,
    labelClass, fieldBoxClass, inputClass, fieldIconClass, editButtonClass,
} from './profileFormStyles';

const CompanyInfo = ({ user, onDataChange }: { user: User | null; onDataChange?: (data: any) => void }) => {
    const [isEdit, setEdit] = useState<boolean>(false);
    const isMounted = useRef(false);

    // default values come from user prop
    const [formData, setFormData] = useState({
        company_name: user?.company_information?.company_name || '',
        position: user?.company_information?.position || '',
        street_address: user?.company_information?.street_address || '',
        city: user?.company_information?.city || '',
        state: user?.company_information?.state || '',
        zip_code: user?.company_information?.zip_code || ''
    });

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { id, value } = e.target;
        setFormData(prev => ({ ...prev, [id]: value }));
    };


    // only sync to parent after user makes a change, not on initial mount
    useEffect(() => {
        if (!isMounted.current) {
            isMounted.current = true;
            return;
        }
        if (onDataChange) {
            onDataChange({ company: formData });
        }
    }, [formData]);

    const field = (
        id: keyof typeof formData,
        label: string,
        placeholder: string,
        icon?: React.ReactNode,
    ) => (
        <div>
            <label htmlFor={id} className={labelClass}>{label}</label>
            <div className={fieldBoxClass(!isEdit)}>
                {icon}
                <input
                    type="text"
                    id={id}
                    defaultValue={user?.company_information?.[id] ?? ""}
                    onChange={handleInputChange}
                    placeholder={placeholder}
                    disabled={!isEdit}
                    className={inputClass}
                />
            </div>
        </div>
    );

    return (
        <div className='py-4'>
            <section className={sectionClass(isEdit)}>
                <div className='mb-5 flex items-start justify-between gap-4'>
                    <div>
                        <h2 className={sectionTitleClass}>Company Information</h2>
                        <p className={sectionSubtitleClass}>Your company and role, and where the business is located.</p>
                    </div>
                    <button
                        type='button'
                        onClick={() => setEdit(prev => !prev)}
                        title={isEdit ? 'Stop editing' : 'Edit'}
                        aria-label={isEdit ? 'Stop editing' : 'Edit company information'}
                        className={editButtonClass(isEdit)}
                    >
                        <MdEdit className='text-base' />
                    </button>
                </div>

                <form action="submit" className='flex flex-col gap-6'>
                    <div className={fieldGridClass}>
                        {field('company_name', 'Company Name', 'Company name', <BsBuildings className={fieldIconClass} />)}
                        {field('position', 'Position / Title', 'e.g. Managing Partner')}
                    </div>

                    <div className='border-t border-gray-200 pt-5'>
                        <h3 className='mb-4 text-sm font-semibold text-gray-900'>Business Address</h3>
                        <div className='grid grid-cols-1 sm:grid-cols-6 gap-x-5 gap-y-4'>
                            <div className='sm:col-span-6'>
                                {field('street_address', 'Street Address', 'Street address', <CiLocationOn className={fieldIconClass} />)}
                            </div>
                            <div className='sm:col-span-3'>{field('city', 'City', 'City')}</div>
                            <div className='sm:col-span-2'>{field('state', 'State', 'State')}</div>
                            <div className='sm:col-span-1'>{field('zip_code', 'ZIP', 'ZIP')}</div>
                        </div>
                    </div>
                </form>
            </section>
        </div>
    );
};

export default CompanyInfo;