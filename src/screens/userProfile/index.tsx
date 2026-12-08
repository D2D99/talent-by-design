import { useState, useEffect, useCallback, type ChangeEvent } from "react";
import { useForm, Controller, type SubmitHandler } from "react-hook-form";
import api from "../../services/axios";
import { AxiosError } from "axios";
import { toast } from "react-toastify";
import SpinnerLoader from "../../components/spinnerLoader";
import { Icon } from "@iconify/react";
import PhoneInput, { isValidPhoneNumber } from "react-phone-number-input";
import "react-phone-number-input/style.css";

const UserProfilePic = "/static/img/ic-profile-ph.svg";

interface ProfileFormData {
  firstName: string;
  middleInitial: string;
  lastName: string;
  dob: string;
  gender: string;
  email: string;
  phoneNumber: string;
  role: string;
  country: string;
  state: string;
  zipCode: string;
  profileImage: string;
  orgName: string;
  orgLogo: string;
  department: string;
}

const OrgLogoPlaceholder = "/static/img/POD-logo.svg";

const UserProfile = () => {
  const {
    register,
    handleSubmit,
    reset,
    watch,
    control,
    formState: { errors },
  } = useForm<ProfileFormData>({
    defaultValues: {
      firstName: "",
      middleInitial: "",
      lastName: "",
      dob: "",
      gender: "",
      email: "",
      phoneNumber: "",
      role: "",
      country: "",
      state: "",
      zipCode: "",
      profileImage: "",
      orgName: "",
      orgLogo: "",
      department: "",
    },
  });

  const formData = watch();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>("");
  const [selectedOrgLogoFile, setSelectedOrgLogoFile] = useState<File | null>(
    null,
  );
  const [orgLogoPreviewUrl, setOrgLogoPreviewUrl] = useState<string>("");
  const [showLogoModal, setShowLogoModal] = useState(false);

  const fetchProfile = useCallback(async () => {
    try {
      const response = await api.get("/auth/my-profile");
      const data = response.data;

      // Format date for input field safely
      let formattedDob = "";
      if (data.dob) {
        const dateObj = new Date(data.dob);
        if (!isNaN(dateObj.getTime())) {
          formattedDob = dateObj.toISOString().split("T")[0];
        }
      }

      reset({
        firstName: data.firstName || "",
        middleInitial: data.middleInitial || "",
        lastName: data.lastName || "",
        dob: formattedDob,
        gender: data.gender || "",
        email: data.email || "",
        phoneNumber: data.phoneNumber || "",
        role: data.role || "",
        country: data.country || "",
        state: data.state || "",
        zipCode: data.zipCode || "",
        profileImage: data.profileImage || "",
        orgName: data.orgName || "",
        orgLogo: data.orgLogo || "",
        department: data.department || "",
      });
      setPreviewUrl(data.profileImage || "");
      setOrgLogoPreviewUrl(data.orgLogo || "");
    } catch (error) {
      console.error("Error fetching profile:", error);
      toast.error("Failed to load profile data");
    } finally {
      setLoading(false);
    }
  }, [reset]);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  const MAX_FILE_SIZE_MB = 4;
  const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;
  const ALLOWED_TYPES = ["image/jpeg", "image/jpg", "image/png"];

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];

      if (!ALLOWED_TYPES.includes(file.type)) {
        toast.error("Only PNG, JPG, and JPEG files are allowed");
        e.target.value = "";
        return;
      }

      if (file.size > MAX_FILE_SIZE_BYTES) {
        toast.error(
          `Profile image size must be less than ${MAX_FILE_SIZE_MB}MB`,
        );
        e.target.value = "";
        return;
      }
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const handleOrgLogoChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];

      if (!ALLOWED_TYPES.includes(file.type)) {
        toast.error("Only PNG, JPG, and JPEG files are allowed");
        e.target.value = "";
        return;
      }

      if (file.size > MAX_FILE_SIZE_BYTES) {
        toast.error(
          `Organization logo size must be less than ${MAX_FILE_SIZE_MB}MB`,
        );
        e.target.value = "";
        return;
      }
      setSelectedOrgLogoFile(file);
      setOrgLogoPreviewUrl(URL.createObjectURL(file));
    }
  };

  const onSubmit: SubmitHandler<ProfileFormData> = async (dataForm) => {
    setSaving(true);

    try {
      const data = new FormData();
      data.append("firstName", dataForm.firstName);
      data.append("middleInitial", dataForm.middleInitial);
      data.append("lastName", dataForm.lastName);
      data.append("dob", dataForm.dob);
      data.append("gender", dataForm.gender);
      data.append("phoneNumber", dataForm.phoneNumber);
      data.append("country", dataForm.country);
      data.append("state", dataForm.state);
      data.append("zipCode", dataForm.zipCode);
      data.append("department", dataForm.department);

      if (selectedFile) {
        data.append("profileImage", selectedFile);
      }

      if (selectedOrgLogoFile) {
        data.append("orgLogo", selectedOrgLogoFile);
      }

      const response = await api.patch("/auth/update-profile", data, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      // Update localStorage user object if it exists
      const savedUser = localStorage.getItem("user");
      if (savedUser && response.data.user) {
        const userObj = JSON.parse(savedUser);
        localStorage.setItem(
          "user",
          JSON.stringify({ ...userObj, ...response.data.user }),
        );
      }

      toast.success("Profile updated successfully!");
      window.dispatchEvent(new CustomEvent("profile-updated"));
      fetchProfile(); // Refresh data
      setIsEditing(false); // Return to read-only mode
    } catch (error: any) {
      console.error("Error updating profile:", error);
      const axiosError = error as AxiosError<{ message: string }>;
      if (axiosError.response?.status === 401) return;

      const fullMessage =
        axiosError.response?.data?.message || "Failed to update profile.";

      // If the message contains multiple errors (separated by comma), split and show multiple toasts
      if (fullMessage.includes(",")) {
        fullMessage.split(",").forEach((msg, index) => {
          toast.error(msg.trim(), { autoClose: 3000 + index * 1000 });
        });
      } else {
        toast.error(fullMessage);
      }
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <SpinnerLoader />;
  }

  return (
    <>
      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="user-profile-screen bg-white border border-[#448CD2] border-opacity-20 shadow-[4px_4px_4px_0px_#448CD21A] sm:p-6 p-4 rounded-[12px] mt-6 min-h-[calc(100vh-162px)]"
      >
        <div className="flex items-center justify-between gap-4 flex-wrap mb-8">
          <h2 className="md:text-2xl text-xl font-bold">My Profile</h2>

          <button
            type={isEditing ? "submit" : "button"}
            onClick={(e) => {
              if (!isEditing) {
                e.preventDefault();
                setIsEditing(true);
              }
            }}
            disabled={saving}
            className="relative overflow-hidden z-0 text-white px-4 h-10 rounded-full flex justify-center items-center gap-1.5 font-semibold text-base uppercase bg-gradient-to-r from-[#1a3652] to-[#448bd2] duration-200 disabled:opacity-40 hover:before:scale-x-100 before:content-[''] before:absolute before:inset-0 before:bg-[#448cd2]/30 before:origin-bottom-left before:scale-x-0 before:transition-transform before:duration-300 before:ease-out before:-z-10 disabled:pointer-events-none disabled:before:content-[''] disabled:before:bg-transparent"
          >
            {saving ? (
              "Saving..."
            ) : isEditing ? (
              <>
                {/* <Icon icon="solar:diskette-bold" width="18" /> */}
                Save
              </>
            ) : (
              <>
                {/* <Icon icon="solar:pen-bold" width="18" /> */}
                Edit
              </>
            )}
          </button>
        </div>

        <div className="mt-8">
          <h4 className="text-xl font-semibold mb-2">General Information</h4>
          <hr className="!border-[#E8E8E8]" />

          <div className="mt-6 flex gap-3 items-center">
            <div className="relative">
              <img
                src={previewUrl || UserProfilePic}
                onError={(e) => {
                  e.currentTarget.src = UserProfilePic;
                }}
                alt="Profile Picture"
                className="rounded-full w-20 h-20 object-cover border-2 border-[#448CD2]/20"
              />

              <label
                htmlFor="upload"
                className={`profile-upload-chip border p-0.5 w-fit rounded-full border-[#4B9BE9]/25 absolute bottom-1 right-0 shadow-sm ${
                  isEditing
                    ? "cursor-pointer bg-white hover:bg-neutral-50"
                    : "bg-gray-50 cursor-not-allowed pointer-events-none"
                }`}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                >
                  <g
                    stroke="#4B9BE9"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                  >
                    <path
                      fill="#4B9BE9"
                      fillOpacity="0"
                      strokeDasharray="20"
                      d="M12 15h2v-6h2.5l-4.5 -4.5M12 15h-2v-6h-2.5l4.5 -4.5"
                    >
                      <animate
                        attributeName="d"
                        dur="1.5s"
                        keyTimes="0;0.5;1"
                        repeatCount="indefinite"
                        values="M12 15h2v-6h2.5l-4.5 -4.5M12 15h-2v-6h-2.5l4.5 -4.5;M12 15h2v-3h2.5l-4.5 -4.5M12 15h-2v-3h-2.5l4.5 -4.5;M12 15h2v-6h2.5l-4.5 -4.5M12 15h-2v-6h-2.5l4.5 -4.5"
                      />
                      <animate
                        fill="freeze"
                        attributeName="stroke-dashoffset"
                        dur="0.5s"
                        values="20;0"
                      />
                      <animate
                        fill="freeze"
                        attributeName="fill-opacity"
                        begin="0.7s"
                        dur="0.4s"
                        to="1"
                      />
                    </path>
                    <path
                      fill="none"
                      strokeDasharray="14"
                      strokeDashoffset="14"
                      d="M6 19h12"
                    >
                      <animate
                        fill="freeze"
                        attributeName="stroke-dashoffset"
                        begin="0.5s"
                        dur="0.2s"
                        to="0"
                      />
                    </path>
                  </g>
                </svg>
                <input
                  type="file"
                  id="upload"
                  className="hidden"
                  accept="image/*"
                  onChange={handleFileChange}
                  disabled={!isEditing}
                />
              </label>
            </div>
            <div>
              <h5 className="font-semibold text-lg">
                {formData.firstName || formData.lastName
                  ? `${formData.firstName}${formData.middleInitial ? ` ${formData.middleInitial}` : ""} ${formData.lastName}`
                  : "User Name"}
              </h5>
              <p className="text-sm text-neutral-400 font-medium -mt-0.5 uppercase">
                {formData.role || "User Role"}
              </p>
            </div>
          </div>

          <div className="grid lg:grid-cols-3 sm:grid-cols-2 gap-6 mt-6">
            <div>
              <label
                htmlFor="fname"
                className="font-bold text-[var(--secondary-color)] text-sm cursor-pointer"
              >
                First Name *
              </label>
              <input
                type="text"
                id="fname"
                disabled={!isEditing}
                className={`font-medium text-sm text-[#5D5D5D] w-full p-3 mt-2 border rounded-lg transition-all outline-none focus-within:shadow-[0_0_1px_rgba(45,93,130,0.5)] ${errors.firstName ? "border-red-500" : "border-[#E8E8E8] focus:border-[var(--primary-color)]"} disabled:bg-gray-50 disabled:cursor-not-allowed`}
                placeholder="Enter your first name"
                {...register("firstName", {
                  required: "First name is required",
                })}
              />
              {errors.firstName && (
                <span className="text-red-500 text-xs mt-1 block">
                  {errors.firstName.message}
                </span>
              )}
            </div>

            <div>
              <label
                htmlFor="mname"
                className="font-bold text-[var(--secondary-color)] text-sm cursor-pointer"
              >
                Middle Initial
              </label>
              <input
                type="text"
                id="mname"
                disabled={!isEditing}
                className="font-medium text-sm text-[#5D5D5D] w-full p-3 mt-2 border rounded-lg transition-all outline-none focus-within:shadow-[0_0_1px_rgba(45,93,130,0.5)] border-[#E8E8E8] focus:border-[var(--primary-color)] disabled:bg-gray-50 disabled:cursor-not-allowed"
                placeholder="Enter your middle initial"
                {...register("middleInitial")}
              />
            </div>

            <div>
              <label
                htmlFor="lname"
                className="font-bold text-[var(--secondary-color)] text-sm cursor-pointer"
              >
                Last Name *
              </label>
              <input
                type="text"
                id="lname"
                disabled={!isEditing}
                className={`font-medium text-sm text-[#5D5D5D] w-full p-3 mt-2 border rounded-lg transition-all outline-none focus-within:shadow-[0_0_1px_rgba(45,93,130,0.5)] ${errors.lastName ? "border-red-500" : "border-[#E8E8E8] focus:border-[var(--primary-color)]"} disabled:bg-gray-50 disabled:cursor-not-allowed`}
                placeholder="Enter your last name"
                {...register("lastName", { required: "Last name is required" })}
              />
              {errors.lastName && (
                <span className="text-red-500 text-xs mt-1 block">
                  {errors.lastName.message}
                </span>
              )}
            </div>

            <div>
              <label
                htmlFor="dob"
                className="font-bold text-[var(--secondary-color)] text-sm cursor-pointer"
              >
                Date of Birth *
              </label>
              <input
                type="date"
                id="dob"
                disabled={!isEditing}
                className={`font-medium text-sm text-[#5D5D5D] w-full p-3 mt-2 border rounded-lg transition-all outline-none focus-within:shadow-[0_0_1px_rgba(45,93,130,0.5)] ${errors.dob ? "border-red-500" : "border-[#E8E8E8] focus:border-[var(--primary-color)]"} disabled:bg-gray-50 disabled:cursor-not-allowed`}
                {...register("dob", {
                  required: "Date of birth is required",
                  validate: (value) => {
                    if (!value) return true;
                    const selected = new Date(value);
                    const today = new Date();
                    today.setHours(0, 0, 0, 0);
                    return (
                      selected <= today || "Please enter a valid date of birth"
                    );
                  },
                })}
              />
              {errors.dob && (
                <span className="text-red-500 text-xs mt-1 block">
                  {errors.dob.message}
                </span>
              )}
            </div>

            <div>
              <label
                htmlFor="gender"
                className="font-bold cursor-pointer text-[var(--secondary-color)] text-sm"
              >
                Gender
              </label>
              <div className="relative w-full">
                <div className="absolute inset-y-0 right-0 top-2 flex items-center pr-3 pointer-events-none">
                  <svg
                    className="h-4 w-4 text-[#5D5D5D]"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M19 9l-7 7-7-7"
                    />
                  </svg>
                </div>
                <select
                  id="gender"
                  disabled={!isEditing}
                  className="font-medium text-sm text-[#5D5D5D] outline-none focus-within:shadow-[0_0_1px_rgba(45,93,130,0.5)] w-full p-3 mt-2 border rounded-lg appearance-none transition-all border-[#E8E8E8] focus:border-[var(--primary-color)] disabled:bg-gray-50 disabled:cursor-not-allowed"
                  {...register("gender")}
                >
                  <option value="">Select</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="email"
                className="font-bold text-[var(--secondary-color)] text-sm cursor-pointer"
              >
                Email
              </label>
              <input
                type="email"
                id="email"
                readOnly
                className="font-medium text-sm text-[#5D5D5D] w-full p-3 mt-2 border rounded-lg transition-all outline-none border-[#E8E8E8] bg-neutral-100 cursor-not-allowed read-only:bg-gray-50"
                placeholder="Enter your email"
                {...register("email")}
              />
            </div>

            <div>
              <label
                htmlFor="phno"
                className="font-bold text-[var(--secondary-color)] text-sm cursor-pointer"
              >
                Phone Number *
              </label>
              <Controller
                name="phoneNumber"
                control={control}
                rules={{
                  required: "Phone number is required",
                  validate: (value) => {
                    if (!value) return true;
                    return (
                      isValidPhoneNumber(value) ||
                      "Please enter a valid phone number"
                    );
                  },
                }}
                render={({ field: { onChange, value } }) => (
                  <PhoneInput
                    id="phno"
                    international
                    defaultCountry="US"
                    value={value}
                    onChange={(val) => onChange(val || "")}
                    disabled={!isEditing}
                    placeholder="Enter your phone number"
                    className={`phone-input-custom font-medium text-sm text-[#5D5D5D] w-full p-3 mt-2 border rounded-lg transition-all outline-none focus-within:shadow-[0_0_1px_rgba(45,93,130,0.5)] ${errors.phoneNumber ? "border-red-500" : "border-[#E8E8E8] focus-within:border-[var(--primary-color)]"} ${!isEditing ? "bg-gray-50 cursor-not-allowed" : ""}`}
                  />
                )}
              />
              {errors.phoneNumber && (
                <span className="text-red-500 text-xs mt-1 block">
                  {errors.phoneNumber.message}
                </span>
              )}
            </div>

            <div>
              <label
                htmlFor="userRole"
                className="font-bold text-[var(--secondary-color)] text-sm cursor-pointer"
              >
                User Role
              </label>
              <input
                type="text"
                id="userRole"
                readOnly
                className="font-medium text-sm text-[#5D5D5D] w-full p-3 mt-2 border rounded-lg transition-all outline-none border-[#E8E8E8] bg-neutral-100 cursor-not-allowed capitalize read-only:bg-gray-50"
                placeholder="User role"
                {...register("role")}
              />
            </div>

            {formData.role !== "superAdmin" && (
              <div>
                <label
                  htmlFor="orgName"
                  className="font-bold text-[var(--secondary-color)] text-sm cursor-pointer"
                >
                  Organization
                </label>
                <input
                  type="text"
                  id="orgName"
                  readOnly
                  className="font-medium text-sm text-[#5D5D5D] w-full p-3 mt-2 border rounded-lg transition-all outline-none border-[#E8E8E8] read-only:bg-gray-50 read-only:cursor-not-allowed"
                  placeholder="Organization name"
                  {...register("orgName")}
                />
              </div>
            )}

            {(formData.role?.toLowerCase() === "leader" ||
              formData.role?.toLowerCase() === "manager" ||
              formData.department) && (
              <div>
                <label
                  htmlFor="department"
                  className="font-bold text-[var(--secondary-color)] text-sm cursor-pointer"
                >
                  Department
                </label>
                <input
                  type="text"
                  id="department"
                  {...register("department")}
                  disabled={
                    !isEditing ||
                    formData.role?.toLowerCase() === "leader" ||
                    formData.role?.toLowerCase() === "manager"
                  }
                  className={`font-medium text-sm text-[#5D5D5D] w-full p-3 mt-2 border rounded-lg transition-all outline-none border-[#E8E8E8] ${
                    !isEditing ||
                    formData.role?.toLowerCase() === "leader" ||
                    formData.role?.toLowerCase() === "manager"
                      ? "read-only:bg-gray-50 read-only:cursor-not-allowed"
                      : "focus:border-[var(--primary-color)]"
                  }`}
                  placeholder="No Department Assigned"
                />
              </div>
            )}

            {/* View Or Edit Organization Logo based on role */}
            {(formData.role === "admin" || orgLogoPreviewUrl) && (
              <div className="relative w-full">
                <label className="font-bold text-[var(--secondary-color)] text-sm mb-2 block">
                  Organization Logo
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={
                      selectedOrgLogoFile
                        ? selectedOrgLogoFile.name
                        : orgLogoPreviewUrl
                          ? formData.orgName + " Logo"
                          : "No Logo Uploaded Yet"
                    }
                    readOnly
                    className="font-medium text-sm text-[#5D5D5D] w-full p-3 border rounded-lg transition-all outline-none border-[#E8E8E8] read-only:bg-gray-50 read-only:cursor-not-allowed pr-[80px]"
                    placeholder="Organization Logo"
                  />
                  <p className="text-xs text-gray-600 mt-1.5 uppercase">
                    Max 4MB <span className="text-gray-950">🞄</span> Allowed
                    only .png, .jpg, .jpeg
                  </p>
                  <div className="absolute right-3 top-3 flex items-center gap-2.5">
                    {orgLogoPreviewUrl && (
                      <button
                        type="button"
                        onClick={() => setShowLogoModal(true)}
                        title="View Logo"
                        className="text-[#448cd2] hover:text-[#2d5d82] focus:outline-none"
                      >
                        <Icon icon="mdi:eye" width="22" height="22" />
                      </button>
                    )}
                    {formData.role === "admin" && (
                      <label
                        className={`cursor-pointer ${!isEditing && "opacity-50 pointer-events-none"}`}
                        title={isEditing ? "Upload Logo" : "Edit to upload"}
                      >
                        <Icon
                          icon="tabler:upload"
                          width="22"
                          height="22"
                          className="text-[#448cd2] hover:text-[#2d5d82]"
                        />
                        <input
                          type="file"
                          className="hidden"
                          accept="image/*"
                          onChange={handleOrgLogoChange}
                          disabled={!isEditing}
                        />
                      </label>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="mt-12">
          <h4 className="text-xl font-semibold mb-2">Address</h4>
          <hr className="!border-[#E8E8E8]" />

          <div className="grid lg:grid-cols-3 sm:grid-cols-2 gap-6 mt-6">
            <div>
              <label
                htmlFor="country"
                className="font-bold text-[var(--secondary-color)] text-sm cursor-pointer"
              >
                Country *
              </label>
              <input
                type="text"
                id="country"
                disabled={!isEditing}
                className={`font-medium text-sm text-[#5D5D5D] w-full p-3 mt-2 border rounded-lg transition-all outline-none focus-within:shadow-[0_0_1px_rgba(45,93,130,0.5)] ${errors.country ? "border-red-500" : "border-[#E8E8E8] focus:border-[var(--primary-color)]"} disabled:bg-gray-50 disabled:cursor-not-allowed`}
                placeholder="Enter your country"
                {...register("country", { required: "Country is required" })}
              />
              {errors.country && (
                <span className="text-red-500 text-xs mt-1 block">
                  {errors.country.message}
                </span>
              )}
            </div>

            <div>
              <label
                htmlFor="city"
                className="font-bold text-[var(--secondary-color)] text-sm cursor-pointer"
              >
                State *
              </label>
              <input
                type="text"
                id="city"
                disabled={!isEditing}
                className={`font-medium text-sm text-[#5D5D5D] w-full p-3 mt-2 border rounded-lg transition-all outline-none focus-within:shadow-[0_0_1px_rgba(45,93,130,0.5)] ${errors.state ? "border-red-500" : "border-[#E8E8E8] focus:border-[var(--primary-color)]"} disabled:bg-gray-50 disabled:cursor-not-allowed`}
                placeholder="Enter your state"
                {...register("state", { required: "State is required" })}
              />
              {errors.state && (
                <span className="text-red-500 text-xs mt-1 block">
                  {errors.state.message}
                </span>
              )}
            </div>

            <div>
              <label
                htmlFor="zipCode"
                className="font-bold text-[var(--secondary-color)] text-sm cursor-pointer"
              >
                Zip Code *
              </label>
              <input
                type="text"
                id="zipCode"
                disabled={!isEditing}
                className={`font-medium text-sm text-[#5D5D5D] w-full p-3 mt-2 border rounded-lg transition-all outline-none focus-within:shadow-[0_0_1px_rgba(45,93,130,0.5)] ${errors.zipCode ? "border-red-500" : "border-[#E8E8E8] focus:border-[var(--primary-color)]"} disabled:bg-gray-50 disabled:cursor-not-allowed`}
                placeholder="Enter your zip code"
                {...register("zipCode", { required: "Zip code is required" })}
              />
              {errors.zipCode && (
                <span className="text-red-500 text-xs mt-1 block">
                  {errors.zipCode.message}
                </span>
              )}
            </div>
          </div>
        </div>
      </form>

      {showLogoModal && (
        <div
          className="fixed inset-0 z-[9999] flex items-center justify-center bg-black bg-opacity-50"
          onClick={() => setShowLogoModal(false)}
        >
          <div
            className="bg-white p-10 rounded-lg relative max-w-[90vw] max-h-[90vh] shadow-xl flex items-center justify-center"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="absolute top-4 right-4 text-gray-500 hover:text-gray-800 focus:outline-none"
              onClick={() => setShowLogoModal(false)}
            >
              <Icon icon="mdi:close" width="24" height="24" />
            </button>
            <img
              src={orgLogoPreviewUrl || OrgLogoPlaceholder}
              alt="Organization Logo Preview"
              className="w-80 mt-5 max-h-max object-contain rounded"
            />
          </div>
        </div>
      )}
    </>
  );
};

export default UserProfile;
