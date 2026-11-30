
function Loader({ message = "Loading, please wait..." }) {
  return (
    <div className="tf-loading" role="status">
      <div className="tf-spinner"></div>
      <span className="tf-loading-text">{message}</span>
    </div>
  );
}

export default Loader;
