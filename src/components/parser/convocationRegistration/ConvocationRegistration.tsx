"use client";

import { submitConvocation, type Fee, type FormState } from "@/actions/submitConvocation";

import RecaptchaProvider from "@/components/recaptcha/RecaptchaProvider";
import { useRecaptcha } from "@/lib/useRecaptcha";
import { startTransition, useActionState, useState } from "react";
import { programmes } from "./programmes";

const initialState: FormState = {
  success: false,
  message: "",
  errors: {},
};

function FieldError({ errors, name }: { errors: Record<string, string[]>; name: string }) {
  return errors?.[name] ? <span className="field_error">{errors[name][0]}</span> : null;
}

function FeeDetails({ fee, registrationNo }: { fee: Fee; registrationNo?: string }) {
  const rows: [string, string][] = [
    ["Fee Applicable", fee.fee_applicable ? "Yes" : "No"],
    ["Convocation Fee", `₹${fee.convocation_fee}`],
    ["Convocation Fee Already Paid", fee.convocation_fee_already_paid ? "Yes" : "No"],
    ["Attire Charge", `₹${fee.attire_charge}`],
    ["Accompanying Persons", String(fee.accompanying_persons)],
    ["Accompanying Charge", `₹${fee.accompanying_charge}`],
    ["Total Payable", `₹${fee.total_payable}`],
  ];

  return (
    <div className="fee_details">
      <h3>Fee Details</h3>
      {registrationNo && <p>Registration No: <strong>{registrationNo}</strong></p>}
      <table className="table table-bordered">
        <tbody>
          {rows.map(([label, value]) => (
            <tr key={label}><th>{label}</th><td>{value}</td></tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function ConvocationRegistration() {
  return (
    <RecaptchaProvider>
      <ConvocationForm />
    </RecaptchaProvider>
  );
}

function ConvocationForm() {
  const [state, formAction, isPending] = useActionState(submitConvocation, initialState);
  const [captchaError, setCaptchaError] = useState("");
  const [portal, setPortal] = useState("jnuimsrc");
  const [programmeType, setProgrammeType] = useState("");
  const courses: string[] = programmes[portal][programmeType] ?? [];
  const { getToken, ready } = useRecaptcha();
  const errors = state.errors;

  function handlePortalChange(value: string) {
    setPortal(value);
    setProgrammeType("");
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setCaptchaError("");

    const formData = new FormData(e.currentTarget);

    try {
      formData.set("recaptchaToken", await getToken("convocation_form"));
    } catch {
      setCaptchaError("Captcha failed to load. Please refresh and try again.");
      return;
    }

    startTransition(() => formAction(formData));
  }

  return (
    <form onSubmit={handleSubmit}>
      <div className="container">
        <div className="conf_topsec">

          <div className="comfrm_grid">

            <div className="comfrm_col">
              <label>Convocation Registration Portal</label>
              <div className="frm_checkbx_group">
                <div className="frm_chcbx">
                  <input type="radio" id="portalJnu" name="portal" value="jnu"
                    checked={portal === "jnu"} onChange={() => handlePortalChange("jnu")} />
                  <label htmlFor="portalJnu">JNU</label>
                </div>
                <div className="convo_guid_pdf">
                  <a href="/pdf/Convocation-26-Invite-and-guidelines-JNU.pdf" target="_blank" rel="noreferrer">
                    <figure><img src="/images/pdf-icon.svg" className="img-fluid" alt="pdf icon" />
                    </figure> Read Guidelines
                  </a>
                </div>
              </div>
              <FieldError errors={errors} name="portal" />
            </div>

            <div className="comfrm_col">
              <label> &nbsp;</label>
              <div className="frm_checkbx_group">
                <div className="frm_chcbx">
                  <input type="radio" id="portalJnuimsrc" name="portal" value="jnuimsrc"
                    checked={portal === "jnuimsrc"} onChange={() => handlePortalChange("jnuimsrc")} />
                  <label htmlFor="portalJnuimsrc">JNUIMSRC (Medical)</label>
                </div>
                <div className="convo_guid_pdf">
                  <a href="/pdf/Convocation-26-Invite-and-guidelines-new-JNUIMSRC.pdf" target="_blank" rel="noreferrer">
                    <figure><img src="/images/pdf-icon.svg" className="img-fluid" alt="pdf icon" />
                    </figure> Read Guidelines
                  </a>
                </div>
              </div>
            </div>

            {/* ERP ID */}
            <div className="comfrm_col">
              <div className="form_group">
                <label htmlFor="erp_id">
                  ERP ID<sup>*</sup>
                </label>
                <input type="text" id="erp_id" name="erp_id" className="form-control" placeholder="ERP ID"
                  maxLength={50} />
                <FieldError errors={errors} name="erp_id" />
              </div>
            </div>

            {/* Enrolment Number */}
            <div className="comfrm_col">
              <div className="form_group">
                <label htmlFor="enrolment_number">
                  Enrolment Number<sup>*</sup>
                </label>
                <input type="text" id="enrolment_number" name="enrolment_number" className="form-control"
                  placeholder="Enrolment Number" maxLength={50} />
                <FieldError errors={errors} name="enrolment_number" />
              </div>
            </div>

            {/* Full Name */}
            <div className="comfrm_col">
              <div className="form_group">
                <label htmlFor="full_name">
                  Name in Full<sup>*</sup>
                </label>
                <input type="text" id="full_name" name="full_name" className="form-control"
                  placeholder="Name in Full" maxLength={150} />
                <FieldError errors={errors} name="full_name" />
              </div>
            </div>

            {/* Father's Name */}
            <div className="comfrm_col">
              <div className="form_group">
                <label htmlFor="father_name">
                  Father’s Name<sup>*</sup>
                </label>
                <input type="text" id="father_name" name="father_name" className="form-control"
                  placeholder="Father’s Name" maxLength={150} />
                <FieldError errors={errors} name="father_name" />
              </div>
            </div>

            {/* Gender */}
            <div className="comfrm_col">
              <div className="form_group">
                <label htmlFor="gender">
                  Gender<sup>*</sup>
                </label>
                <select id="gender" name="gender" className="form-control nice-select" defaultValue="" required>
                  <option value="" disabled>Select Gender</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
                <FieldError errors={errors} name="gender" />
              </div>
            </div>

            {/* Programme Type */}
            <div className="comfrm_col">
              <div className="form_group">
                <label htmlFor="programme_type">
                  Select Programme Type<sup>*</sup>
                </label>
                <select key={portal} id="programme_type" name="programme_type" className="form-control nice-select"
                  defaultValue="" onChange={(e) => setProgrammeType(e.target.value)} required>
                  <option value="" disabled>Select Type</option>
                  <option value="UG">Under Graduate</option>
                  <option value="PG">Post Graduate</option>
                  {portal !== "jnuimsrc" && (
                    <>
                      <option value="DOCTORAL">Doctoral</option>
                      <option value="DIPLOMA">Diploma</option>
                    </>
                  )}
                </select>
                <FieldError errors={errors} name="programme_type" />
              </div>
            </div>

            {/* Programme Name */}
            <div className="comfrm_col">
              <div className="form_group">
                <label htmlFor="programme_name">
                  Name of the Programme<sup>*</sup>
                </label>
                <select key={`${portal}-${programmeType}`} id="programme_name" name="programme_name"
                  className="form-control nice-select" defaultValue="" disabled={!programmeType} required>
                  <option value="" disabled>
                    {programmeType ? "Select Course" : "Select Programme Type First"}
                  </option>
                  {courses.map((course) => (
                    <option key={course} value={course}>{course}</option>
                  ))}
                </select>
                <FieldError errors={errors} name="programme_name" />
              </div>
            </div>

            {/* Other Programme */}
            <div className="comfrm_col">
              <div className="form_group">
                <label htmlFor="other_programme">
                  If Other Programme
                </label>
                <input type="text" id="other_programme" name="other_programme" className="form-control"
                  placeholder="Other Programme" maxLength={150} />
                <FieldError errors={errors} name="other_programme" />
              </div>
            </div>

            {/* Mobile Number */}
            <div className="comfrm_col">
              <div className="form_group">
                <label htmlFor="mobile">
                  Mobile Number<sup>*</sup>
                </label>
                <input type="tel" id="mobile" name="mobile" className="form-control"
                  placeholder="Mobile Number" inputMode="numeric" maxLength={10}
                  pattern="[6-9][0-9]{9}" />
                <FieldError errors={errors} name="mobile" />
              </div>
            </div>

            {/* WhatsApp Number */}
            <div className="comfrm_col">
              <div className="form_group">
                <label htmlFor="whatsapp">
                  WhatsApp Number
                </label>
                <input type="tel" id="whatsapp" name="whatsapp" className="form-control"
                  placeholder="WhatsApp Number" inputMode="numeric" maxLength={10}
                  pattern="[6-9][0-9]{9}" />
                <FieldError errors={errors} name="whatsapp" />
              </div>
            </div>

            {/* Email */}
            <div className="comfrm_col">
              <div className="form_group">
                <label htmlFor="email">
                  Email Address<sup>*</sup>
                </label>
                <input type="email" id="email" name="email" className="form-control"
                  placeholder="Email Address" maxLength={150} />
                <FieldError errors={errors} name="email" />
              </div>
            </div>

            {/* Address */}
            <div className="comfrm_col">
              <div className="form_group">
                <label htmlFor="address">
                  Address<sup>*</sup>
                </label>
                <textarea id="address" name="address" className="form-control" maxLength={1000}
                  placeholder="Permanent Address for Correspondence"></textarea>
                <FieldError errors={errors} name="address" />
              </div>
            </div>

            {/* Alumni Meet */}
            <div className="comfrm_col">
              <div className="form_group">
                <label htmlFor="alumni_meet">
                  Alumni Meet (22 Feb 2025 Evening)<sup>*</sup>
                </label>
                <select id="alumni_meet" name="alumni_meet" className="form-control nice-select"
                  defaultValue="" required>
                  <option value="" disabled>Select Option</option>
                  <option value="1">Yes</option>
                  <option value="0">No</option>
                </select>
                <FieldError errors={errors} name="alumni_meet" />
              </div>
            </div>

            {/* Musical Evening */}
            <div className="comfrm_col">
              <div className="form_group">
                <label htmlFor="musical_evening">
                  Musical Evening with Gala Dinner<sup>*</sup>
                </label>
                <select id="musical_evening" name="musical_evening" className="form-control nice-select"
                  defaultValue="" required>
                  <option value="" disabled>Select Option</option>
                  <option value="1">Yes</option>
                  <option value="0">No</option>
                </select>
                <FieldError errors={errors} name="musical_evening" />
              </div>
            </div>

            {/* Convocation Degree */}
            <div className="comfrm_col">
              <div className="form_group">
                <label>
                  Convocation Degree<sup>*</sup>
                </label>
                <div className="frm_checkbx_group">
                  <div className="frm_chcbx">
                    <input type="radio" id="inPerson" name="convocation_mode" value="in_person"
                      defaultChecked />
                    <label htmlFor="inPerson">In Person</label>
                  </div>
                  <div className="frm_chcbx">
                    <input type="radio" id="inAbsentia" name="convocation_mode" value="in_absentia" />
                    <label htmlFor="inAbsentia">In Absentia</label>
                  </div>
                </div>
                <FieldError errors={errors} name="convocation_mode" />
              </div>
            </div>

            {/* Number of Accompanying Persons */}
            <div className="comfrm_col">
              <div className="form_group">
                <label htmlFor="accompanying_persons">
                  Number of Accompanying Persons<sup>*</sup>
                </label>
                <select id="accompanying_persons" name="accompanying_persons" className="form-control nice-select"
                  defaultValue="1" >
                  <option value="1">1 Person</option>
                  <option value="2">2 Persons</option>
                  <option value="3">3 Persons</option>
                  <option value="4">4 Persons</option>
                  <option value="5">5 Persons</option>
                </select>
                <FieldError errors={errors} name="accompanying_persons" />
              </div>
            </div>

            {/* Accommodation Required */}
            <div className="comfrm_col">
              <div className="form_group">
                <label>
                  Accommodation Required (on nominal payment)
                  <sup>*</sup>
                </label>
                <div className="frm_checkbx_group">
                  <div className="frm_chcbx">
                    <input type="radio" id="accommodationYes" name="accommodation_required" value="1"
                      defaultChecked  />
                    <label htmlFor="accommodationYes">Yes</label>
                  </div>
                  <div className="frm_chcbx">
                    <input type="radio" id="accommodationNo" name="accommodation_required" value="0" />
                    <label htmlFor="accommodationNo">No</label>
                  </div>
                </div>
                <FieldError errors={errors} name="accommodation_required" />
              </div>
            </div>

          </div>

          <button type="submit" className="btn btn-primary" disabled={!ready || isPending || state.success}>
            {isPending ? "Submitting..." : "Submit"}
          </button>
          {captchaError && <span className="field_error">{captchaError}</span>}
          {state.message && (
            <p role={state.success ? "status" : "alert"} className={state.success ? "success_msg" : "field_error"}>
              {state.message}
            </p>
          )}
          {state.fee && <FeeDetails fee={state.fee} registrationNo={state.registrationNo} />}
        </div>
      </div>
    </form>
  );
}