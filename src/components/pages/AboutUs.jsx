
/* Imports the files needed for the About Us page. */
import React from 'react';
import '../../css/aboutUs.css';

function AboutUs() {
    return (
        <div className="aboutUs">

            {/* Main About Us Content */}
            <main className="aboutUsMain">

               {/* Food image on the left */}
               <div className="aboutUsImage">
                  <img
                     src="/images/image9.png"
                     alt="Fresh ingredients arranged in a kitchen"
                  />
               </div>

               <section className="aboutUsContent">
               {/* About CookbookWorld introduction */}
               <h1>About CookbookWorld</h1>

               <p>
                   Welcome to CookbookWorld, your go-to destination for
                   discovering delicious recipes and making the most of
                   the ingredients you already have at home!
               </p>

               <p>
                  We understand that planning meals can sometimes be
                  challenging, especially when working with limited
                  ingredients, specific dietary preferences, or a busy
                  schedule. That's why CookbookWorld was created: to make
                  finding and preparing meals easier, more convenient,
                  and enjoyable.
               </p>

               <p>
                  CookbookWorld is a recipe finder web application designed
                  to help home cooks discover recipes based on available
                  ingredients, dietary requirements, and cooking time.
                  Whether you're looking for a quick meal, exploring new
                  dishes, or trying to use ingredients before they go to
                  waste, CookbookWorld helps you find recipes that suit
                  your needs.
               </p>

               {/* Our mission */}
               <h2>Our Mission</h2>

               <p>
                   At CookbookWorld, our mission is to make everyday cooking
                   easier, more accessible, and more enjoyable for everyone.
                   We aim to help home cooks save time, explore new
                   possibilities, reduce food waste, and feel more confident
                   in the kitchen.
               </p>

               {/* Closing statement */}
               <p>
                   <strong>
                      With CookbookWorld, great meals start with what
                      you already have!
                   </strong>
               </p>
               </section>

            </main>

        </div>
    );
}

export default AboutUs;
