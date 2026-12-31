"use client";

import { submitJestForm } from "@/actions/submitJestForm";
import RecaptchaProvider from "@/components/recaptcha/RecaptchaProvider";
import { useRecaptcha } from "@/lib/useRecaptcha";
import { startTransition, useActionState, useState } from "react";

const initialState = {
  success: false,
  message: "",
  errors: {} as Record<string, string[]>,
};

export default function JestForm() {
  return (
    <RecaptchaProvider>
      <JestFormContent />
    </RecaptchaProvider>
  );
}

function JestFormContent() {
  const [state, formAction, isPending] = useActionState(
    submitJestForm,
    initialState,
  );
  const [clientError, setClientError] = useState("");
  const { getToken, ready } = useRecaptcha();
  const errors = state.errors;

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setClientError("");
    const formData = new FormData(e.currentTarget);

    for (const key of ["upload_certificate_path", "aadhaar_photo_path"]) {
      const file = formData.get(key) as File;
      if (file.size > 1.5 * 1024 * 1024) {
        setClientError(`${file.name} is larger than 1.5 MB.`);
        return;
      }
    }

    try {
      formData.set("recaptchaToken", await getToken("jest_form"));
    } catch {
      setClientError("Captcha failed to load. Please refresh and try again.");
      return;
    }

    startTransition(() => formAction(formData));
  }

  return (
    <form onSubmit={handleSubmit}>
      <div className="container">
        <div className="conf_topsec">
          <div className="com_ftitle">
            <h4 className="font24">Student Personal Details</h4>
          </div>
          <div className="row">
            {/* Full Name */}
            <div className="col-lg-4">
              <div className="form_group">
                <label htmlFor="studentName">
                  {" "}
                  Full Name of the Student<sup>*</sup>{" "}
                </label>{" "}
                <input
                  type="text"
                  id="studentName"
                  name="student_name"
                  className="form-control"
                  placeholder="Full Name of the Student"
                  
                />
                {errors?.student_name && (
                  <span className="field_error">{errors.student_name[0]}</span>
                )}
              </div>
            </div>
            {/* Father's Name */}
            <div className="col-lg-4">
              <div className="form_group">
                <label htmlFor="fatherName">
                  {" "}
                  Father's Name<sup>*</sup>{" "}
                </label>{" "}
                <input
                  type="text"
                  id="fatherName"
                  name="father_name"
                  className="form-control"
                  placeholder="Father's Name"
                  
                />
                {errors?.father_name && (
                  <span className="field_error">{errors.father_name[0]}</span>
                )}
              </div>
            </div>
            {/* Date of Birth */}
            <div className="col-lg-4">
              <div className="form_group">
                <label htmlFor="dob">
                  {" "}
                  Date of Birth<sup>*</sup>{" "}
                </label>{" "}
                <input
                  type="date"
                  id="dob"
                  name="date_of_birth"
                  className="form-control"
                  
                />
                {errors?.date_of_birth && (
                  <span className="field_error">{errors.date_of_birth[0]}</span>
                )}
              </div>
            </div>
            {/* Contact Number */}
            <div className="col-lg-4">
              <div className="form_group">
                <label htmlFor="mobile">
                  {" "}
                  Contact Number<sup>*</sup>{" "}
                </label>{" "}
                <input
                  type="tel"
                  id="mobile"
                  name="contact_number"
                  className="form-control"
                  placeholder="Contact Number"
                  inputMode="numeric"
                  pattern="[0-9]{10}"
                  maxLength={10}
                  
                />
                {errors?.contact_number && (
                  <span className="field_error">
                    {errors.contact_number[0]}
                  </span>
                )}
              </div>
            </div>
            {/* Email Address */}
            <div className="col-lg-4">
              <div className="form_group">
                <label htmlFor="email">
                  {" "}
                  Email Address<sup>*</sup>{" "}
                </label>{" "}
                <input
                  type="email"
                  id="email"
                  name="email"
                  className="form-control"
                  placeholder="Email Address"
                  
                />
                {errors?.email && (
                  <span className="field_error">{errors.email[0]}</span>
                )}
              </div>
            </div>
            {/* Nationality */}
            <div className="col-lg-4">
              <div className="form_group">
                <label htmlFor="nationality">
                  {" "}
                  Nationality<sup>*</sup>{" "}
                </label>{" "}
                <input
                  type="text"
                  id="nationality"
                  name="nationality"
                  className="form-control"
                  placeholder="Nationality"
                  
                />
                {errors?.nationality && (
                  <span className="field_error">{errors.nationality[0]}</span>
                )}
              </div>
            </div>
            {/* Gender */}
            <div className="col-lg-4">
              <div className="form_group">
                <label htmlFor="gender">
                  {" "}
                  Gender<sup>*</sup>{" "}
                </label>
                <select
                  id="gender"
                  name="gender"
                  className="form-control"
                  
                  defaultValue=""
                >
                  <option value="" disabled>
                    Select Gender
                  </option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
                {errors?.gender && (
                  <span className="field_error">{errors.gender[0]}</span>
                )}
              </div>
            </div>
          </div>
          {/* ================= Address ================= */}
          <div className="com_ftitle">
            <h4 className="font24">Address</h4>
          </div>
          <div className="row">
            {/* Address */}
            <div className="col-lg-12">
              <div className="form_group">
                <label htmlFor="address">
                  {" "}
                  Address<sup>*</sup>{" "}
                </label>{" "}
                <textarea
                  id="address"
                  name="address"
                  className="form-control"
                  placeholder="Enter Address"
                  rows={3}
                  
                ></textarea>
                {errors?.address && (
                  <span className="field_error">{errors.address[0]}</span>
                )}
              </div>
            </div>
            {/* Country */}
            <div className="col-lg-4">
              <div className="form_group">
                <label htmlFor="country">
                  {" "}
                  Country<sup>*</sup>{" "}
                </label>{" "}
                <input
                  type="text"
                  id="country"
                  name="country"
                  className="form-control"
                  placeholder="Country"
                  
                />
                {errors?.country && (
                  <span className="field_error">{errors.country[0]}</span>
                )}
              </div>
            </div>
            {/* State */}
            <div className="col-lg-4">
              <div className="form_group">
                <label htmlFor="state">
                  {" "}
                  Select State<sup>*</sup>{" "}
                </label>
                <select
                  id="state"
                  name="state"
                  className="form-control"
                  
                  defaultValue=""
                >
                  <option value="" disabled>
                    Select State
                  </option>
                  <option value="33">Andaman and Nicobar Islands</option>
                  <option value="20">Andhra Pradesh</option>
                  <option value="27">Arunachal Pradesh</option>
                  <option value="28">Assam</option>
                  <option value="17">Bihar</option>
                  <option value="34">Chandigarh</option>
                  <option value="13">Chhattisgarh</option>
                  <option value="35">Dadra and Nagar Haveli</option>
                  <option value="36">Daman and Diu</option>
                  <option value="9">Delhi</option>
                  <option value="21">Goa</option>
                  <option value="7">Gujarat</option>
                  <option value="8">Haryana</option>
                  <option value="14">Himachal Pradesh</option>
                  <option value="10">Jammu &amp; Kashmir</option>
                  <option value="18">Jharkhand</option>
                  <option value="29">Kerala</option>
                  <option value="37">Lakshadweep</option>
                  <option value="2">Madhya Pradesh</option>
                  <option value="11">Maharashtra</option>
                  <option value="24">Mizoram</option>
                  <option value="25">Nagaland</option>
                  <option value="16">Odisha</option>
                  <option value="39">Puducherry</option>
                  <option value="3">Punjab</option>
                  <option value="1">Rajasthan</option>
                  <option value="31">Sikkim</option>
                  <option value="15">Tamil Nadu</option>
                  <option value="32">Tripura</option>
                  <option value="4">Uttar Pradesh</option>
                  <option value="12">Uttarakhand</option>
                  <option value="6">West Bengal</option>
                </select>
                {errors?.state && (
                  <span className="field_error">{errors.state[0]}</span>
                )}
              </div>
            </div>
            {/* City */}
            <div className="col-lg-4">
              <div className="form_group">
                <label htmlFor="city">
                  {" "}
                  City<sup>*</sup>{" "}
                </label>{" "}
                <input
                  type="text"
                  id="city"
                  name="city"
                  className="form-control"
                  placeholder="City"
                  
                />
                {errors?.city && (
                  <span className="field_error">{errors.city[0]}</span>
                )}
              </div>
            </div>
            {/* Pin Code */}
            <div className="col-lg-4">
              <div className="form_group">
                <label htmlFor="pinCode">
                  {" "}
                  Pin Code<sup>*</sup>{" "}
                </label>{" "}
                <input
                  type="number"
                  id="pinCode"
                  name="pin_code"
                  className="form-control"
                  placeholder="Pin Code"
                  inputMode="numeric"
                  pattern="[0-9]{6}"
                  maxLength={6}
                  
                />
                {errors?.pin_code && (
                  <span className="field_error">{errors.pin_code[0]}</span>
                )}
              </div>
            </div>
          </div>
          {/* ================= General Information ================= */}
          <div className="com_ftitle">
            <h4 className="font24">General Information</h4>
          </div>
          <div className="row">
            {/* Category */}
            <div className="col-lg-4">
              <div className="form_group">
                <label htmlFor="category">
                  {" "}
                  Category<sup>*</sup>{" "}
                </label>
                <select
                  id="category"
                  name="category"
                  className="form-control"
                  
                  defaultValue=""
                >
                  <option value="" disabled>
                    Select Category
                  </option>
                  <option value="General">General</option>
                  <option value="SC">SC</option>
                  <option value="ST">ST</option>
                  <option value="OBC">OBC</option>
                  <option value="PH">PH</option>
                </select>
                {errors?.category && (
                  <span className="field_error">{errors.category[0]}</span>
                )}
              </div>
            </div>
            {/* Aadhar Number */}
            <div className="col-lg-4">
              <div className="form_group">
                <label htmlFor="aadharNumber">
                  {" "}
                  Aadhar Number
                </label>{" "}
                <input
                  type="text"
                  id="aadharNumber"
                  name="aadhaar_number"
                  className="form-control"
                  placeholder="Aadhar Number"
                  inputMode="numeric"
                  pattern="[0-9]{12}"
                  maxLength={12}
                  
                />
                {errors?.aadhaar_number && (
                  <span className="field_error">{errors.aadhaar_number[0]}</span>
                )}
              </div>
            </div>
            {/* Certificate Upload */}
            <div className="col-lg-6">
              <div className="form_group fil_upload">
                <label htmlFor="certificate">
                  {" "}
                  Upload Relevant Certificate Copy<sup>*</sup>{" "}
                </label>{" "}
                <input
                  type="file"
                  id="certificate"
                  name="upload_certificate_path"
                  className="form-control"
                  accept=".jpg,.jpeg,.png,.pdf"
                  
                />{" "}
                <small>
                  {" "}
                  File type must be JPG, PNG or PDF and maximum size should be
                  1.5 MB.{" "}
                </small>
                {errors?.upload_certificate_path && (
                  <span className="field_error">{errors.upload_certificate_path[0]}</span>
                )}
              </div>
            </div>
            {/* Aadhar Photo */}
            <div className="col-lg-6">
              <div className="form_group fil_upload">
                <label htmlFor="aadharPhoto">
                  {" "}
                  Aadhar Photo<sup>*</sup>{" "}
                </label>{" "}
                <input
                  type="file"
                  id="aadharPhoto"
                  name="aadhaar_photo_path"
                  className="form-control"
                  accept=".jpg,.jpeg,.png,.pdf"
                  
                />{" "}
                <small>
                  {" "}
                  File type must be JPG, PNG or PDF and maximum size should be
                  1.5 MB.{" "}
                </small>
                {errors?.aadhaar_photo_path && (
                  <span className="field_error">{errors.aadhaar_photo_path[0]}</span>
                )}
              </div>
            </div>
            {/* Stream */}
            <div className="col-lg-4">
              <div className="form_group">
                <label htmlFor="stream">
                  {" "}
                  Stream<sup>*</sup>{" "}
                </label>
                <select
                  id="stream"
                  name="stream"
                  className="form-control"
                  
                  defaultValue=""
                >
                  <option value="" disabled>
                    Select Stream
                  </option>
                  <option value="Arts">Arts</option>
                  <option value="Commerce">Commerce</option>
                  <option value="PCM">PCM</option>
                  <option value="PCB">PCB</option>
                </select>
                {errors?.stream && (
                  <span className="field_error">{errors.stream[0]}</span>
                )}
              </div>
            </div>
          </div>
          <div className="com_ftitle">
            <h4 className="font24">Qualifications</h4>
          </div>
          {/* ================= Class 10th Details ================= */}
          <div className="col-lg-12">
            <div className="form_group">
              <label>
                {" "}
                Class 10th
              </label>
              <div className="age_ingrup">
                <input
                  type="text"
                  name="class_10_board"
                  className="form-control"
                  placeholder="Board"
                  
                />{" "}
                <input
                  type="text"
                  name="class_10_passing_year"
                  className="form-control"
                  placeholder="Passing Year"
                  maxLength={4}
                  
                />{" "}
                <input
                  type="text"
                  name="class_10_subject"
                  className="form-control"
                  placeholder="Subject"
                  
                />{" "}
                <input
                  type="text"
                  name="class_10_percentage"
                  className="form-control"
                  placeholder="% of Marks Obtained"
                  
                />
              </div>
              {errors?.class_10_board && (
                <span className="field_error">{errors.class_10_board[0]}</span>
              )}
              {errors?.class_10_passing_year && (
                <span className="field_error">
                  {errors.class_10_passing_year[0]}
                </span>
              )}
              {errors?.class_10_subject && (
                <span className="field_error">{errors.class_10_subject[0]}</span>
              )}
              {errors?.class_10_percentage && (
                <span className="field_error">
                  {errors.class_10_percentage[0]}
                </span>
              )}
            </div>
          </div>
          {/* ================= Class 12th Details ================= */}
          <div className="col-lg-12">
            <div className="form_group">
              <label>
                {" "}
                Class 12th
              </label>
              <div className="age_ingrup">
                <input
                  type="text"
                  name="class_12_board"
                  className="form-control"
                  placeholder="Board"
                  
                />{" "}
                <input
                  type="text"
                  name="class_12_passing_year"
                  className="form-control"
                  placeholder="Passing Year"
                  maxLength={4}
                  
                />{" "}
                <input
                  type="text"
                  name="class_12_subject"
                  className="form-control"
                  placeholder="Subject"
                  
                />{" "}
                <input
                  type="text"
                  name="class_12_percentage"
                  className="form-control"
                  placeholder="% of Marks Obtained"
                  
                />
              </div>
              {errors?.class_12_board && (
                <span className="field_error">{errors.class_12_board[0]}</span>
              )}
              {errors?.class_12_passing_year && (
                <span className="field_error">
                  {errors.class_12_passing_year[0]}
                </span>
              )}
              {errors?.class_12_subject && (
                <span className="field_error">{errors.class_12_subject[0]}</span>
              )}
              {errors?.class_12_percentage && (
                <span className="field_error">
                  {errors.class_12_percentage[0]}
                </span>
              )}
            </div>
          </div>
          {/* ================= Submit Button ================= */}
          <div className="col-lg-12">
            <button
              type="submit"
              className="btn btn-primary"
              disabled={!ready || isPending}
            >
              {" "}
              {isPending ? "Submitting..." : "Submit"}{" "}
            </button>
            {clientError && <span className="field_error">{clientError}</span>}
            {state.message && (
              <p role="alert" className="field_error">
                {state.message}
              </p>
            )}
          </div>
        </div>
      </div>
    </form>
  );
}
