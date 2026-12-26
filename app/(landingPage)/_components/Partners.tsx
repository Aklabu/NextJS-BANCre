import Image from 'next/image';
import Marquee from "react-fast-marquee"

const images = [
    { src: '/images/Companies/AEW_logo.png', alt: 'Partner 1' },
    { src: '/images/Companies/ashland_pacific_management_logo.png', alt: 'Partner 2' },
    { src: '/images/Companies/bridgeton_holdings_logo.png', alt: 'Partner 3' },
    { src: '/images/Companies/CIM_Logo.png', alt: 'Partner 4' },
    { src: '/images/Companies/Deutsche-Bank-logo.png', alt: 'Partner 5' },
    { src: '/images/Companies/FiveSquares_logo.png', alt: 'Partner 6' },
    { src: '/images/Companies/GoodlifeHousing_logo.png', alt: 'Partner 7' },
    { src: '/images/Companies/Hines_logo.png', alt: 'Partner 8' },
    { src: '/images/Companies/Jamison_logo.png', alt: 'Partner 9' },
    { src: '/images/Companies/Koar_logo.png', alt: 'Partner 10' },
    { src: '/images/Companies/Miami Freedom Park_Logo.png', alt: 'Partner 11' },
    { src: '/images/Companies/Oaktree_logo.png', alt: 'Partner 12' },
    { src: '/images/Companies/pacific_castle_logo.png', alt: 'Partner 13' },
    { src: '/images/Companies/PalatineCapital_logo.png', alt: 'Partner 14' },
    { src: '/images/Companies/Redcar_logo.png', alt: 'Partner 15' },
];

// Logos keep their own colors. Most are dark on transparent, so each sits on a light tile.
const Partners = () => {
    return (
        <div className="py-4">
            <Marquee gradient gradientColor="#0C1B33" gradientWidth={120} speed={40} pauseOnHover>
                {images.map((image, index) => (
                    <div key={index} className="mx-3 flex h-20 w-44 items-center justify-center rounded-2xl bg-white px-6 shadow-[0_10px_30px_-12px_rgba(0,0,0,0.6)] ring-1 ring-white/10 transition-transform duration-300 hover:-translate-y-1">
                        <Image
                            src={image.src}
                            alt={image.alt}
                            width={100}
                            height={100}
                            className="max-h-10 w-auto object-contain object-center"
                        />
                    </div>
                ))}
            </Marquee>
        </div>
    );
};

export default Partners;
