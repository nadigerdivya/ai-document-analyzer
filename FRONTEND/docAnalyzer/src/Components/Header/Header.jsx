import { useState } from 'react'
import { useNavigate, useLocation } from "react-router-dom";

function Header() {
    const navigate = useNavigate();
    const location = useLocation();
    const [isDropdownOpen, setDropdownOpen] = useState(false);

    const handleHomePageRedirect = (e) => {
        e.preventDefault();
        navigate("/");
    };

    const handleUserIconClick = (e) => {
        e.preventDefault();
        setDropdownOpen(!isDropdownOpen);
    }

    return (
        <>
            <header className="absolute inset-x-0 top-0 z-50">
                <nav className="flex items-center justify-between p-6 lg:px-8" aria-label="Global">
                    <div className="flex lg:flex-1">
                        <a href="#" onClick={handleHomePageRedirect} className="flex -m-1.5" >
                            <img className="inline-block size-10 rounded-full ring-2 ring-white" src="/logo.png" alt="Logo" />
                            <span className="p-2 font-extrabold">DOCUMENT ANALYZER</span>
                        </a>
                    </div>
                    {
                        location.pathname !== "/login" &&
                        <div className="lg:flex lg:flex-1 lg:justify-end">
                            {location.pathname === "/" ? (
                                <a href="/login" className="text-sm/6 font-semibold text-gray-900">Sign in <span aria-hidden="true">&rarr;</span></a>
                            ) : (
                                <div className="flex items-center gap-2">
                                    <div className="flex -space-x-2 overflow-hidden">
                                        <img className="inline-block size-10 rounded-full ring-2 ring-white" src="/User.png" alt="User" />
                                    </div>
                                    <button type="button" id="menu-button" aria-expanded="true" aria-haspopup="true" onClick={handleUserIconClick}>
                                        <svg className="-mr-1 size-5 text-gray-400" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true" data-slot="icon">
                                            <path fillRule="evenodd" d="M5.22 8.22a.75.75 0 0 1 1.06 0L10 11.94l3.72-3.72a.75.75 0 1 1 1.06 1.06l-4.25 4.25a.75.75 0 0 1-1.06 0L5.22 9.28a.75.75 0 0 1 0-1.06Z" clipRule="evenodd" />
                                        </svg>
                                    </button>
                                </div>
                            )}
                        </div>
                    }
                    <div className={isDropdownOpen ? "absolute right-6 z-10 mt-26 w-30 origin-top-right rounded-md bg-white ring-1 shadow-lg ring-black/5 focus:outline-hidden" : "hidden"} role="menu" aria-orientation="vertical" aria-labelledby="menu-button" tabIndex="-1">
                        <div className="py-1" role="none">
                            <form method="POST" action="#" role="none" onClick={handleHomePageRedirect}>
                                <button type="submit" className="block w-full px-4 py-2 text-left text-sm text-gray-700" role="menuitem" tabIndex="-1" id="menu-item-3">Sign out</button>
                            </form>
                        </div>
                    </div>

                </nav>
                {/* <div className="h-20 divide-y divide-gray-300"></div> */}

                {/* Mobile version  */}
                {/* <div className="lg:hidden" role="dialog" aria-modal="true">
                    <div className="fixed inset-0 z-50"></div>
                    <div className="fixed inset-y-0 right-0 z-50 w-full overflow-y-auto bg-white px-6 py-6 sm:max-w-sm sm:ring-1 sm:ring-gray-900/10">
                        <div className="flex items-center justify-between">
                            <a className="flex # -m-1.5 p-1.5">
                                <img className="h-8 w-auto" src="/logo.png" alt="Logo" />
                                <span className="px-4 py-2 font-extrabold">DOCUMENT ANALYZER</span>
                            </a>

                            <a href="#" className="-mx-3 block rounded-lg px-3 py-2.5 text-base/7 font-semibold text-gray-900 hover:bg-gray-50">Log in</a>

                        </div>


                    </div>
                </div> */}
            </header>
        </>
    )
}

export default Header
