import React, { useState, useEffect } from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { FreeMode, Navigation, Thumbs } from 'swiper/modules';

// Import Swiper styles
import 'swiper/css';
import 'swiper/css/free-mode';
import 'swiper/css/navigation';
import 'swiper/css/thumbs';

export default function ProductGallery({ data }) {
  
  const [thumbsSwiper, setThumbsSwiper] = useState(null);
  const [images, setImages] = useState([]);

  useEffect(() => {
    if (typeof window !== 'undefined' && data) {
      const parser = new DOMParser();
      const doc = parser.parseFromString(data, 'text/html');
      const imgElements = doc.querySelectorAll('img');
      const imageUrls = Array.from(imgElements).map((img) => img.getAttribute('src'));
      setImages(imageUrls);
    }
  }, [data]);

  if (images.length === 0) {
    return <div>Loading gallery...</div>;
  }

  return (
    <div className="product-gallery">
      {/* Main Image Swiper */}
      <Swiper
        style={{
          '--swiper-navigation-color': '#000',
          '--swiper-pagination-color': '#000',
        }}
        spaceBetween={10}
        navigation={true}
        thumbs={{ swiper: thumbsSwiper }}
        modules={[FreeMode, Navigation, Thumbs]}
        className="mainSwiper"
      >
        {images.map((src, index) => (
          <SwiperSlide key={index}>
            <div className='aspect-square bg-white rounded-2xl p-2 shadow-sm border border-gray-100'>
                <img src={src} alt={`Main image ${index + 1}`} className="w-full object-contain rounded-2xl aspect-square" />
            </div>
          </SwiperSlide>
        ))}
      </Swiper>

      {/* Thumbnail Swiper */}
      <Swiper
        onSwiper={setThumbsSwiper}
        spaceBetween={10}
        slidesPerView={5}
        freeMode={true}
        watchSlidesProgress={true}
        modules={[FreeMode, Navigation, Thumbs]}
        className="thumbSwiper mt-2"
      >
        {images.map((src, index) => (
          <SwiperSlide key={index}>
            <div className='aspect-square bg-white rounded-lg p-1 shadow-sm my-2 group-[.swiper-slide-thumb-active]:border-2 group-[.swiper-slide-thumb-active]:border-black'>
                <img src={src} alt={`Thumbnail ${index + 1}`} className="cursor-pointer rounded object-contain aspect-square" />
            </div>
          </SwiperSlide>
        ))}
      </Swiper>
    </div>
  );
}
