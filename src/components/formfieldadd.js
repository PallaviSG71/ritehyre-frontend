function FormFieldAdd({ fieldName = "", value = "", onInputChange }) {
  return (
    <div
      className="form-group"
      style={{
        display: "flex",
        flexDirection: "column",
        marginBottom: "20px",
        width: "100%",
      }}
    >
      <label
        style={{
          fontWeight: "800",
          marginBottom: "8px",
          fontSize: "16px",
          color: "#333",
          textAlign: "left",
        }}
      >
        {fieldName}
      </label>
      <input
        type="text"
        className="form-control"
        placeholder="Your answer here"
        value={value}
        onChange={(e) => onInputChange(fieldName, e.target.value)}
        required
        style={{
          padding: "12px",
          borderRadius: "8px",
          border: "1px solid #ccc",
          boxShadow: "inset 0 1px 3px rgba(0,0,0,0.1)",
          fontSize: "15px",
          width: "100%",
        }}
      />
    </div>
  );
}

export default FormFieldAdd;
