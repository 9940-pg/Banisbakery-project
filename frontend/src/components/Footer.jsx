import React from "react"

export default function Footer() {
    return (
        <>
            {/* Footer section max-w-7xl */}
            <section className="bg-gray-800 text-white py-16">
                <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                     {/* Newsletter */}
                    <div className="text-center mb-12">
                        <h2 className="text-3xl lg:text-5xl mb-1">Stay Sweet with Our Newsletter</h2>
                        <p className="text-gray-300 mb-8">Get exclusive deals, new product updates, and sweet recipes delivered to
                            your inbox</p>
                        <div className="max-w-md mx-auto flex">
                            <input type="email"
                                className="bg-white flex-1 px-4 py-3 focus:outline-none focus:border-none text-gray-900"
                                placeholder="Enter your email" />
                                <button
                                    className="bg-primarycolor px-6 py-3 hover:bg-secondarycolor/65 text-white transition">Subscribe</button>
                        </div>
                    </div>

                    {/* Footer section */}
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pt-8 border-t border-primarycolor/50">
                        <div>
                            <h3 className="text-xl lg:text-2xl mb-4">Banis Bakeries</h3>
                            <p className="text-gray-300 mb-4">Creating sweet memories with every bite. Premium cakes and desserts
                                made with love.</p>
                            <div className="flex space-x-4">
                                <a href="#" className="text-gray-300 hover:text-white">
                                    <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 512 512">
                                        <path
                                            d="M512 256C512 114.6 397.4 0 256 0S0 114.6 0 256C0 376 82.7 476.8 194.2 504.5V334.2H141.4V256h52.8V222.3c0-87.1 39.4-127.5 125-127.5c16.2 0 44.2 3.2 55.7 6.4V172c-6-.6-16.5-1-29.6-1c-42 0-58.2 15.9-58.2 57.2V256h83.6l-14.4 78.2H287V510.1C413.8 494.8 512 386.9 512 256h0z" />
                                    </svg>
                                </a>
                                <a href="#" className="text-gray-300 hover:text-white">
                                    <svg className="w-6 h-6" fill="currentColor" xmlns="http://www.w3.org/2000/svg"
                                        viewBox="0 0 448 512">
                                        <path
                                            d="M64 32C28.7 32 0 60.7 0 96V416c0 35.3 28.7 64 64 64H384c35.3 0 64-28.7 64-64V96c0-35.3-28.7-64-64-64H64zm297.1 84L257.3 234.6 379.4 396H283.8L209 298.1 123.3 396H75.8l111-126.9L69.7 116h98l67.7 89.5L313.6 116h47.5zM323.3 367.6L153.4 142.9H125.1L296.9 367.6h26.3z" />
                                    </svg>
                                </a>
                                <a href="#" className="text-gray-300 hover:text-white">
                                    <svg className="w-6 h-6" fill="currentColor" xmlns="http://www.w3.org/2000/svg"
                                        viewBox="0 0 448 512">
                                        <path
                                            d="M224.1 141c-63.6 0-114.9 51.3-114.9 114.9s51.3 114.9 114.9 114.9S339 319.5 339 255.9 287.7 141 224.1 141zm0 189.6c-41.1 0-74.7-33.5-74.7-74.7s33.5-74.7 74.7-74.7 74.7 33.5 74.7 74.7-33.6 74.7-74.7 74.7zm146.4-194.3c0 14.9-12 26.8-26.8 26.8-14.9 0-26.8-12-26.8-26.8s12-26.8 26.8-26.8 26.8 12 26.8 26.8zm76.1 27.2c-1.7-35.9-9.9-67.7-36.2-93.9-26.2-26.2-58-34.4-93.9-36.2-37-2.1-147.9-2.1-184.9 0-35.8 1.7-67.6 9.9-93.9 36.1s-34.4 58-36.2 93.9c-2.1 37-2.1 147.9 0 184.9 1.7 35.9 9.9 67.7 36.2 93.9s58 34.4 93.9 36.2c37 2.1 147.9 2.1 184.9 0 35.9-1.7 67.7-9.9 93.9-36.2 26.2-26.2 34.4-58 36.2-93.9 2.1-37 2.1-147.8 0-184.8zM398.8 388c-7.8 19.6-22.9 34.7-42.6 42.6-29.5 11.7-99.5 9-132.1 9s-102.7 2.6-132.1-9c-19.6-7.8-34.7-22.9-42.6-42.6-11.7-29.5-9-99.5-9-132.1s-2.6-102.7 9-132.1c7.8-19.6 22.9-34.7 42.6-42.6 29.5-11.7 99.5-9 132.1-9s102.7-2.6 132.1 9c19.6 7.8 34.7 22.9 42.6 42.6 11.7 29.5 9 99.5 9 132.1s2.7 102.7-9 132.1z" />
                                    </svg>
                                </a>
                                <a href="#" className="text-gray-300 hover:text-white">
                                    <svg className="w-6 h-6" fill="currentColor" xmlns="http://www.w3.org/2000/svg"
                                        viewBox="0 0 448 512">
                                        <path
                                            d="M416 32H31.9C14.3 32 0 46.5 0 64.3v383.4C0 465.5 14.3 480 31.9 480H416c17.6 0 32-14.5 32-32.3V64.3c0-17.8-14.4-32.3-32-32.3zM135.4 416H69V202.2h66.5V416zm-33.2-243c-21.3 0-38.5-17.3-38.5-38.5S80.9 96 102.2 96c21.2 0 38.5 17.3 38.5 38.5 0 21.3-17.2 38.5-38.5 38.5zm282.1 243h-66.4V312c0-24.8-.5-56.7-34.5-56.7-34.6 0-39.9 27-39.9 54.9V416h-66.4V202.2h63.7v29.2h.9c8.9-16.8 30.6-34.5 62.9-34.5 67.2 0 79.7 44.3 79.7 101.9V416z" />
                                    </svg>
                                </a>

                            </div>
                        </div>
                        <div>
                            <h4 className="text-xl lg:text-2xl mb-4">Quick Links</h4>
                            <ul className="space-y-2 text-gray-300">
                                <li><a href="#" className="hover:text-white">About Us</a></li>
                                <li><a href="#" className="hover:text-white">Menu</a></li>
                                <li><a href="#" className="hover:text-white">Custom Orders</a></li>
                                <li><a href="#" className="hover:text-white">Catering</a></li>
                            </ul>
                        </div>
                        <div>
                            <h4 className="text-xl lg:text-2xl mb-4">Customer Care</h4>
                            <ul className="space-y-2 text-gray-300">
                                <li><a href="#" className="hover:text-white">Contact Us</a></li>
                                <li><a href="#" className="hover:text-white">FAQ</a></li>
                                <li><a href="#" className="hover:text-white">Shipping Info</a></li>
                                <li><a href="#" className="hover:text-white">Returns</a></li>
                            </ul>
                        </div>
                        <div>
                            <h4 className="text-xl lg:text-2xl mb-4">Contact Info</h4>
                            <div className="space-y-2 text-gray-300">
                                <p>📍 123 Somwhere in the Dubai, UAE</p>
                                <p>📞 (+971) 123-4567</p>
                                <p>✉️ hello@banisbakeries.com</p>
                                <p>🕒 Mon-Sun: 8AM - 10PM</p>
                            </div>
                        </div>
                    </div>

                    {/* Copyright section */}
                    <div className="text-center pt-8 mt-8 border-t border-primarycolor/50">
                        <p className="text-gray-300">© 2025 Banis Bakeries. All rights reserved.</p>
                    </div>
                </div>
            </section>
        </>
    )
}
