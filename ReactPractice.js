import React,{useState} from "react";

function Button(){
  const [label,setLabel]=useState("Click Me");
  const [bgColor,setBgColor]=useState("red");

  function clickButton(){
    setLabel("I have been clicked");
  }

  return (
    <button onClick={clickButton}>
        {label}
    </button>
  );

}

export default Button;