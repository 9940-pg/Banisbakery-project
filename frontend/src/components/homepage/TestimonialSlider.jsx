import React from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Pagination, Autoplay } from 'swiper/modules';

// Import Swiper styles
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';

const TestimonialSlider = () => {
  // Default testimonials data if none provided
  const defaultTestimonials = [
    {
      id: 1,
      name: 'Elizabeth Jacob',
      role: 'Customer',
      image: 'https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
      rating: 5,
      testimonial: "Visited here recently and I'm in love with their freshly baked goodies. My favorites and a must-try are the Cream Buns and the Cookies. The cream bun is so soft and delicious. There are a variety of cookies and they all are too good. Also check out their baklava, cakes & other sweets."
    },
    {
      id: 2,
      name: 'Michael Chen',
      role: 'Regular Customer',
      image: 'https://images.pexels.com/photos/1222271/pexels-photo-1222271.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
      rating: 5,
      testimonial: "The quality of their pastries is absolutely outstanding! I've been coming here for over a year and every single item I've tried has exceeded my expectations. Their croissants are flaky perfection and the chocolate eclairs are heavenly. Highly recommend to anyone with a sweet tooth!"
    },
    {
      id: 3,
      name: 'Sarah Williams',
      role: 'Loyal Customer',
      image: 'https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
      rating: 5,
      testimonial: "This bakery has become my go-to place for special occasions and daily treats alike. The staff is incredibly friendly and knowledgeable about their products. Their custom cakes are works of art and taste even better than they look. Five stars all the way!"
    },
    {
      id: 4,
      name: 'David Rodriguez',
      role: 'Food Enthusiast',
      image: 'https://images.pexels.com/photos/1704488/pexels-photo-1704488.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
      rating: 5,
      testimonial: "As someone who appreciates fine baking, I can confidently say this place delivers excellence in every bite. The attention to detail in their presentation and the authentic flavors make this my favorite bakery in town. Don't miss their seasonal specials!"
    }
  ];

  const testimonialData = defaultTestimonials;

  const StarIcon = () => (
    <svg className="w-5 h-5 text-yellow-400 fill-current" viewBox="0 0 20 20">
      <path d="M10 15l-5.878 3.09 1.123-6.545L.489 6.91l6.572-.955L10 0l2.939 5.955 6.572.955-4.756 4.635 1.123 6.545z" />
    </svg>
  );

  const renderStars = (rating) => {
    return Array.from({ length: 5 }, (_, index) => (
      <StarIcon key={index} />
    ));
  };

  return (
    <div className="relative">
      <Swiper
        modules={[Navigation, Pagination, Autoplay]}
        slidesPerView={1}
        spaceBetween={30}
        loop={true}
        autoplay={{
          delay: 5000,
          disableOnInteraction: false,
        }}
        pagination={{
          el: '.testimonial-pagination',
          clickable: true,
          bulletClass: 'swiper-pagination-bullet',
          bulletActiveClass: 'swiper-pagination-bullet-active',
        }}
        navigation={{
          nextEl: '.testimonial-next',
          prevEl: '.testimonial-prev',
        }}
        breakpoints={{
          640: {
            slidesPerView: 1,
            spaceBetween: 20,
          },
          768: {
            slidesPerView: 1,
            spaceBetween: 30,
          },
          1024: {
            slidesPerView: 1,
            spaceBetween: 40,
          }
        }}
        className="testimonial-swiper"
      >
        {testimonialData.map((testimonial) => (
          <SwiperSlide key={testimonial.id}>
            <div className="bg-white rounded-2xl shadow-lg p-8 md:p-12 mx-4 text-center">
              <div className="w-full flex justify-center items-center gap-5 mb-6">
                <div className="flex justify-center mb-0">
                  <img 
                    src={testimonial.image}
                    alt={testimonial.name}
                    className="w-20 h-20 rounded-full object-cover border-4 border-orange-100"
                  />
                </div>
                <div className="mb-0 text-left">
                  <h3 className="text-2xl text-gray-900 mb-0">{testimonial.name}</h3>
                  <p className="text-orange-500 font-medium">{testimonial.role}</p>
                  <div className="flex mt-3">
                    <div className="flex space-x-1">
                      {renderStars(testimonial.rating)}
                    </div>
                  </div>
                </div>
              </div>
              <blockquote className="text-gray-700 text-lg leading-relaxed italic max-w-2xl mx-auto">
                "{testimonial.testimonial}"
              </blockquote>
            </div>
          </SwiperSlide>
        ))}
      </Swiper>

      {/* Navigation Arrows */}
      <div className="swiper-button-prev testimonial-prev"></div>
      <div className="swiper-button-next testimonial-next"></div>

      {/* Pagination Dots */}
      <div className="swiper-pagination testimonial-pagination"></div>
    </div>
  );
};

export default TestimonialSlider;