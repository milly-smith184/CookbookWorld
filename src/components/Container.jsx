import React from 'react';
import styles from "../css/container.module.css";

/* Creates a reusable container component to wrap and style child elements. */
export default function Container({ children }) {
   return (
	   <div className={styles.parentContainer}>
	      {children}	
	   </div>
   )
}
