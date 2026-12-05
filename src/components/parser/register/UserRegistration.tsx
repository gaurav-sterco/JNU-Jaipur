"use client"

import { submitUserRegistrationForm } from "@/actions/submitUserRegistration";
import { useRecaptcha } from "@/lib/useRecaptcha";
import { startTransition, useActionState, useRef, useState } from "react"

const initialState = {success:false, message:"", errors:{
    organization_name: [] as string[],
    organization_working: [] as string[],
    email: [] as string[],
    mobile: [] as string[],
    contact_person_name: [] as string[],
}};

export default function UserRegistration() {
    const [state, formAction, isPending] = useActionState(submitUserRegistrationForm, initialState);
    const [captchaError, setCaptchaError] = useState("");
    const { getToken, ready } = useRecaptcha();

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setCaptchaError("");

        if(!ready){
            setCaptchaError("Captcha is still loading. Please try again in a moment.");
            return;
        }

        const formData = new FormData(e.currentTarget);

        try{
            const token = await getToken('register_form');
            formData.set("recaptchaToken", token);
        }catch{
            setCaptchaError("Captcha failed to load. Please refresh and try again.");
            return;
        }

        startTransition(()=>formAction(formData));
        
    }

    return (
        // <form action={formAction} onSubmit={handleSubmit}>
        //     <h3>Submit Your Request</h3>

        //     <div className="form-group">
        //         <input type="text" name="name" placeholder="Name" />
        //         {state.errors?.name && <span className="field_error">{state.errors.name[0]}</span>}
        //     </div>

        //     <div className="form-group">
        //         <input type="email" name="email" placeholder="Email Address" />
        //         {state.errors?.email && <span className="field_error">{state.errors.email[0]}</span>}
        //     </div>
            
        //     <div className="form-group">
        //         <input type="text" name="phone" placeholder="Telephone Number" />
        //         {state.errors?.phone && <span className="field_error">{state.errors.phone[0]}</span>}
        //     </div>
            
        //     <div className="form-group">
        //         <input type="text" name="course" placeholder="Course Interested in" />
        //     </div>
            
        //     <div className="form-group">
        //         <textarea name="query" rows={3} placeholder="How can we help?" />
        //     </div>

        //     <div className="form-group">
        //         <div className="recaptcha_wrapper">
        //             <ReCAPTCHA
        //                 ref={recaptchaRef}
        //                 sitekey={process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY!}
        //                 onChange={(token) => {
        //                     setCaptchaToken(token);
        //                     if (token) setCaptchaClientError("");
        //                 }}
        //                 onExpired={() => setCaptchaToken(null)}
        //             />
        //         </div>
        //         <input type="hidden" name="captchaToken" value={captchaToken ?? ""} />
        //         {(captchaClientError || (!captchaToken && state.errors?.captcha)) && (
        //             <span className="field_error">
        //                 {captchaClientError || state.errors?.captcha?.[0]}
        //             </span>
        //         )}
        //     </div>
            
        //     <button type="submit" disabled={isPending}>
        //         {isPending ? "Submitting..." : "Submit"}
        //     </button>
        // </form>

        <form action={formAction} onSubmit={handleSubmit}>
            {captchaError  && (
                <span className="field_error">
                    {captchaError  || state.errors?.captcha?.[0]}
                </span>
            )}
                <div className="container">
                    <div className="conf_topsec">
                        <div className="comfrm_grid">
                            <div className="comfrm_col">
                                <div className="form_group">
                                    <label htmlFor="organization_name">
                                        Company/Agency/Organization/Institute Name<sup>*</sup>
                                    </label>
                                    <input type="text" id="organization_name" className="form-control"
                                        placeholder="Company/Agency/Organization/Institute Name" />
                                    {state.errors?.organization_name && <span className="field_error">{state.errors.organization_name[0]}</span>}
                                </div>
                            </div>

                            <div className="comfrm_col">
                                <div className="form_group">
                                    <label htmlFor="organizationWorking">
                                        Organization Working<sup>*</sup>
                                    </label>
                                    <input type="text" id="organizationWorking" className="form-control"
                                        placeholder="Organization Working" />
                                </div>
                            </div>

                            <div className="comfrm_col">
                                <div className="form_group">
                                    <label htmlFor="emailId"> Email ID<sup>*</sup> </label>
                                    <input type="email" id="emailId" className="form-control" placeholder="Email ID" />
                                </div>
                            </div>

                            <div className="comfrm_col">
                                <div className="form_group">
                                    <label htmlFor="mobileNo"> Mobile No<sup>*</sup> </label>
                                    <input type="tel" id="mobileNo" className="form-control" placeholder="Mobile No" />
                                </div>
                            </div>

                            <div className="comfrm_col">
                                <div className="form_group">
                                    <label htmlFor="contactPersonName"> Contact Person Name<sup>*</sup> </label>
                                    <input type="text" id="contactPersonName" className="form-control"
                                        placeholder="Contact Person Name" />
                                </div>
                            </div>

                            <div className="comfrm_col">
                                <div className="form_group">
                                    <label htmlFor="gstin"> GSTIN </label>
                                    <input type="text" id="gstin" className="form-control" placeholder="GSTIN" />
                                </div>
                            </div>

                            <div className="comfrm_col">
                                <div className="form_group">
                                    <label htmlFor="address"> Address </label>
                                    <input type="text" id="address" className="form-control" placeholder="Address" />
                                </div>
                            </div>

                            <div className="comfrm_col">
                                <div className="form_group">
                                    <label htmlFor="city"> City </label>
                                    <input type="text" id="city" className="form-control" placeholder="City" />
                                </div>
                            </div>

                            <div className="comfrm_col">
                                <div className="form_group">
                                    <label htmlFor="mobile">Select State</label>
                                    <select className="form-control">
                                        <option value="0">Select State</option>
                                        <option value="33">Andaman and Nicobar Islands</option>
                                        <option value="20">Andhra Pradesh </option>
                                        <option value="27">Arunachal Pradesh</option>
                                        <option value="28">Assam</option>
                                        <option value="17">Bihar</option>
                                        <option value="34">Chandigarh</option>
                                        <option value="13">Chattisgarh </option>
                                        <option value="35">Dadra and Nagar Haveli</option>
                                        <option value="36">Daman and Diu</option>
                                        <option value="9">Delhi</option>
                                        <option value="21">Goa </option>
                                        <option value="7">Gujarat </option>
                                        <option value="8">Haryana </option>
                                        <option value="14">Himachal Pradesh </option>
                                        <option value="10">Jammu &amp; Kashmir</option>
                                        <option value="18">Jharkhand</option>
                                        <option value="47">Kathmandu</option>
                                        <option value="29">Kerala</option>
                                        <option value="37">Lakshadweep</option>
                                        <option value="2">Madhya Pradesh</option>
                                        <option value="11">Maharashtra </option>
                                        <option value="24">Mizoram</option>
                                        <option value="25">Nagaland</option>
                                        <option value="16">Orissa</option>
                                        <option value="39">Puducherry</option>
                                        <option value="3">Punjab</option>
                                        <option value="1">Rajasthan</option>
                                        <option value="31">Sikkim</option>
                                        <option value="15">Tamil Nadu</option>
                                        <option value="32">Tripura</option>
                                        <option value="4">Uttar Pradesh </option>
                                        <option value="12">Uttarakhand</option>
                                        <option value="6">West Bengal </option>

                                    </select>
                                </div>
                            </div>

                            <div className="comfrm_col">
                                <div className="form_group">
                                    <label htmlFor="country"> Country </label>
                                    <input type="text" id="country" className="form-control" placeholder="Country" />
                                </div>
                            </div>
                            
                        </div>
                        <button type="submit" disabled={!ready || isPending}>
                            {isPending ? "Submitting..." : "Submit"}
                        </button>
                    </div>
                </div>
            </form>
    )
}