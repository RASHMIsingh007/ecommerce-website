import React from "react";
import "./Hero.css";
import hero_image from "../Assets/ecom.png";
import hand_icon from "../Assets/hand_icon.png";
import arrow_icon from "../Assets/arrow.png";
import { Link } from "react-router-dom";

const Hero = () => {
  return (
    <div className="hero">
      <div className="hero-left">
        <h2>NEW ARRIVALS ONLY</h2>
        <div>
          <div className="hero-hand-icon">
            <p>new</p>
            <img src={hand_icon} alt="" />
          </div>
          <p>collections</p>
          <p>for everyone</p>
        </div>
        <div className="hero-latest-btn">
          <div>
            <Link to={"/mens"}>
            Latest Collection
            </Link>
            </div>
          <img src={arrow_icon} alt="" />
        </div>
      </div>
      {/* this place is for the website name */}
      
      { <div className="hero-right">
        <img src={hero_image} alt="hero" />
      </div> }
    </div>
  );
};

export default Hero;
