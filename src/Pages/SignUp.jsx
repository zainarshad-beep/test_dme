import React from "react";
import logo from "../assets/Images/logo.png";
import { AiOutlineMail } from "react-icons/ai";
import { MdLockOutline } from "react-icons/md";
import { FaUser } from "react-icons/fa";
import { NavLink } from "react-router-dom";

const SignUp = () => {
  return (
    <div className=" bg-blue-secondary h-screen  ">
      <div className="flex flex-col lg:flex-row justify-center items-center ">
        <div>
          <div className="flex  lg:px-56 justify-center ">
            <img src={logo} alt="Benefits" className="lg:w-[1000px] w-[70%]" />
          </div>
        </div>
        <div className=" flex lg:w-full w-[90%] lg:pt-16 pt-4 order-2 lg:order-none">
          <form className="bg-white p-6 rounded-lg shadow-md w-full max-w-lg pb-20">
            <h2 className="text-2xl font-sans font-bold mb-4 text-center pb-10">
              Create an account
            </h2>
            <div className="flex gap-3">
              <div className="">
                <div className="justify-start flex items-start text-lg font-medium">
                  First Name
                </div>
                <div className={` border p-4 flex  items-center gap-2 `}>
                  <p>
                    <FaUser className="text-xl text-gray-500" />
                  </p>
                  <input
                    type="name"
                    id="name"
                    name="name"
                    className="outline-none  w-full    bottom-0"
                    placeholder="First Name"
                    aria-required="true"
                  />
                </div>
              </div>
              <div className="">
                <div className="justify-start flex items-start text-lg font-medium">
                  Last Name
                </div>
                <div className={` border p-4 flex  items-center gap-2 `}>
                  <p>
                    <FaUser className="text-xl text-gray-500" />
                  </p>
                  <input
                    type="name"
                    id="name"
                    name="name"
                    className="outline-none  w-full    bottom-0"
                    placeholder="Last Name"
                    aria-required="true"
                  />
                </div>
              </div>
            </div>
            <div className="mb-4 relative">
              <div className="justify-start flex items-start text-lg font-medium">
                Email
              </div>

              <div className={` border p-4 flex  items-center gap-2 `}>
                <p>
                  <AiOutlineMail className="text-2xl text-gray-500" />
                </p>
                <input
                  type="email"
                  id="Email"
                  name="Email"
                  className="outline-none  w-full    bottom-0"
                  placeholder="Type your Email"
                  aria-required="true"
                />
              </div>
            </div>
            <div className="mb-4">
              <label className="justify-start flex items-start text-lg font-medium">
                Password
              </label>
              <div className={` border p-4 flex  items-center gap-2 `}>
                <p>
                  <MdLockOutline className="text-2xl text-gray-500" />
                </p>
                <input
                  type="password"
                  id="password"
                  name="password"
                  className="outline-none w-full    bottom-0"
                  placeholder="Type your Password"
                  aria-required="true"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-blue-secondary mt-6 text-white py-3 rounded-lg"
            >
              Sign Up
            </button>
            <div className="flex justify-center items-center">
              <div className=" text-sm py-2">Already have an account?</div>
              <NavLink to="/">
                <button className="text-blue-secondary font-semibold">
                  Log In
                </button>
              </NavLink>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default SignUp;
