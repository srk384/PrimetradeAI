import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import { registerUser } from "../api/auth";
import { toast } from "react-toastify";

const Singnup = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [signupForm, setSignupForm] = useState({});
  const [error, setError] = useState({});
  const [isLoading, setIsLoading] = useState(false);

  const navigate = useNavigate();

  const notify = () => toast("User created successfully!");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setSignupForm({ ...signupForm, [name]: value });
    setError({});
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError({});

    if (signupForm.password !== signupForm.confirmPassword) {
      setError({ confirmPassword: true });
      setIsLoading(false);
      return;
    }

    // Remove confirmPassword from the form data before sending
    const { confirmPassword, ...userData } = signupForm;

    try {
      const response = await registerUser(userData);

      // Store token in localStorage
      localStorage.setItem("token", response.token);

      // Store user data if needed
      localStorage.setItem(
        "user",
        JSON.stringify({
          _id: response._id,
          name: response.name,
          email: response.email,
          role: response.role,
        })
      );

      notify();

      window.dispatchEvent(new Event("userLogin"));

      navigate("/home");
    } catch (error) {
      console.log("Registration error:", error);

      if (error.message && error.message.includes("User already exists")) {
        setError({ userexist: true });
      } else {
        setError({ generalError: "Registration failed. Please try again." });
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col lg:flex-row items-center h-screen bg-gray-800">
      <div className="w-full lg:max-w-[600px] h-full bg-gray-200 flex justify-center flex-col px-6 sm:px-12 lg:px-24 py-8 sm:py-12 lg:py-16 rounded-none lg:rounded-r-4xl">
        <div>
          <div>
            <h2 className="text-2xl sm:text-3xl font-semibold mb-2 mt-0">
              Create an account
            </h2>
            <p className="text-sm text-gray-600 mb-8 leading-relaxed">
              Start project management.
            </p>

            <form
              className="flex flex-col gap-1 text-left"
              onSubmit={handleSubmit}
            >
              <label className="font-medium text-sm text-gray-800 mt-2">
                Name
              </label>
              <input
                name="name"
                type="text"
                placeholder="Name"
                required
                onChange={handleChange}
                className="p-3 border border-gray-300 rounded-lg outline-none text-sm w-full box-border bg-white"
              />
              <label className="font-medium text-sm text-gray-800 mt-2">
                Email
              </label>
              <input
                name="email"
                type="email"
                placeholder="Example@email.com"
                required
                onChange={handleChange}
                className="p-3 border border-gray-300 rounded-lg outline-none text-sm w-full box-border bg-white"
              />

              <label className="font-medium text-sm text-gray-800 mt-2">
                Create Password
              </label>
              <div className="relative">
                <input
                  name="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="at least 8 characters"
                  minLength={8}
                  required
                  onChange={handleChange}
                  className="p-3 border border-gray-300 rounded-lg outline-none text-sm w-full box-border pr-12 bg-white"
                />
                <span
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 cursor-pointer text-gray-500"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {!showPassword && (
                    <img src="/svgs/Show.svg" alt="show" className="w-4 h-4" />
                  )}
                  {showPassword && (
                    <img src="/svgs/Hide.svg" alt="hide" className="w-4 h-4" />
                  )}
                </span>
              </div>

              <label className="font-medium text-sm text-gray-800 mt-2">
                Confirm Password
              </label>
              <div className="relative">
                <input
                  name="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder="at least 8 characters"
                  minLength={8}
                  required
                  onChange={handleChange}
                  className="p-3 border border-gray-300 rounded-lg outline-none text-sm w-full box-border pr-12 bg-white"
                />
                <span
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 cursor-pointer text-gray-500"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                >
                  {!showConfirmPassword && (
                    <img src="/svgs/Show.svg" alt="show" className="w-4 h-4" />
                  )}
                  {showConfirmPassword && (
                    <img src="/svgs/Hide.svg" alt="hide" className="w-4 h-4" />
                  )}
                </span>
              </div>
              {error.confirmPassword && (
                <div className="text-sm text-red-500">
                  Password does not match
                </div>
              )}
              {error.userexist && (
                <div className="text-sm text-red-500">
                  User already exists, Please Sign In.
                </div>
              )}
              {error.generalError && (
                <div className="text-sm text-red-500">{error.generalError}</div>
              )}
              <button
                type="submit"
                className="bg-gray-800 text-white p-3 border-none rounded-lg text-base cursor-pointer mt-4 hover:bg-black disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={isLoading}
              >
                {isLoading ? (
                  <div className="w-4 h-4 border-2 border-white border-t-gray-400 rounded-full animate-spin mx-auto"></div>
                ) : (
                  " Sign up"
                )}
              </button>
            </form>

            <p className="text-sm mt-12 text-gray-800">
              Don&apos;t you have an account?{" "}
              <Link to="/login" className="text-blue-600 no-underline">
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>

      <div className="hidden lg:flex h-full justify-center items-center flex-col w-full gap-24">
        <div className="flex text-white gap-32">
          <h1 className="text-4xl font-bold">
            Welcome to <br /> Primetrade
          </h1>
          <img src="/svgs/Logo.svg" alt="logo" className="w-20 h-20" />
        </div>
        <div>
          <img className="w-full h-auto" src="/svgs/Login.svg" alt="loginImg" />
        </div>
      </div>
    </div>
  );
};

export default Singnup;
