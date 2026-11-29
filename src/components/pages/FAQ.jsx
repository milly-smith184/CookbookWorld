/* Imports the files needed for the FAQ component */
import React, { useState } from 'react';
import '../../css/FAQ.css';

function FAQ() {

    /* Stores the question currently expanded */
    const [activeQuestion, setActiveQuestion] = useState(null);

    /* Stores the frequently asked questions and their answers */
    const questions = [
        {
            question: 'What is CookbookWorld?',
            answer: 'CookbookWorld is a recipe finder web application that helps users discover recipes based on their available ingredients, dietary preferences, and cooking time.'
        },
        {
            question: 'How can I find recipes using ingredients I already have?',
            answer: 'To learn how to search for recipes using ingredients you have at home, visit the How It Works link in the footer for a step-by-step guide.'
        },
        {
            question: 'Can I find recipes that match my dietary preferences?',
            answer: 'Yes! CookbookWorld is designed to help you find recipes that suit different dietary needs and preferences.'
        },
        {
            question: 'Can I save my favourite recipes?',
            answer: 'Yes! You can save recipes to your favourites so you can easily find and revisit them whenever you want.'
        },
        {
            question: 'Can I find recipes that are quick to prepare?',
            answer: 'Yes! You can look for recipes based on cooking time to help you find meals that fit your schedule.'
        }
    ];

    /* Opens or closes a selected question */
    const toggleQuestion = (index) => {
        setActiveQuestion(activeQuestion === index ? null : index);
    };

    return (
        <div className="faqPage">

            {/* FAQ page heading */}
            <div className="faqHeader">
                <h1>Frequently Asked Questions</h1>
                <p>Find answers to common questions about CookbookWorld.</p>
            </div>

            {/* FAQ questions and answers */}
            <div className="faqContainer">

                {questions.map((item, index) => (
                    <div className="faqItem" key={index}>

                        {/* Clickable question */}
                        <button
                            className="faqQuestion"
                            onClick={() => toggleQuestion(index)}
                        >
                            <span>{item.question}</span>

                            <span className="faqIcon">
                                {activeQuestion === index ? '−' : '+'}
                            </span>
                        </button>

                        {/* Displays the answer when expanded */}
                        {activeQuestion === index && (
                            <div className="faqAnswer">
                                <p>{item.answer}</p>
                            </div>
                        )}

                    </div>
                ))}

            </div>

        </div>
    );
}

export default FAQ;
