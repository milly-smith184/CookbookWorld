import styles from "../css/innerContainer.module.css";

/* Creates a reusable inner container to wrap and style child elements. */
export default function InnerContainer ({children}) {
	return <div className={styles.innerContainer}>{children}</div>
}
