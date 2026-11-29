/* Imports the files needed for the Contact component */
import React from 'react';
import '../../css/Contact.css';

function Contact() {
    return (
        <div className="contactPage">

            {/* Contact page heading */}
            <div className="contactHeader">
                <h1>Contact Us</h1>
                <p>
                    Have a question or need assistance?
                    We'd love to hear from you!
                </p>
            </div>

            {/* Displays the available contact information */}
            <div className="contactContainer">

                <div className="contactInfo">
                    <h2>Get in Touch</h2>

                    <p>
                        For any enquiries, feedback, or assistance,
                        feel free to contact us using the details below.
                    </p>
                    
                    {/* Email contact information */}
                    <div className="contactDetail">
                        <h3>Email</h3>
                        <a href="mailto:cookbookworld@gmail.com">
                            cookbookworld@gmail.com
                        </a>
                    </div>

                    {/* Phone contact information */}
					<div className="contactDetail">
    					<h3>Phone</h3>
    					<p>+1 868-321-7654</p>
					</div>
                </div>

            </div>

        </div>
    );
}

export default Contact;
