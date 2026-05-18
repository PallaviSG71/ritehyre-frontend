import '../App.css'

const CenterDivider = ({ width = '75%', color = '#000', margin = '20px auto', style }) => {
  const dividerStyle = {
    width: width,
    height: '0.8px',
    backgroundColor: color,
    margin: margin,
  };

  return <div style={dividerStyle}></div>;
};

export default CenterDivider;
