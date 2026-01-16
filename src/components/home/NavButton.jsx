// NavButton.jsx

const NavButton = ({ title, onClick = () => { } }) => {
    return (
        <button
            onClick={onClick}
            className="bg-transparent border border-white text-white font-semibold text-[14px] py-1.5 px-6 rounded-full cursor-pointer hover:bg-white hover:text-primary transition-colors duration-300"
        >
            {title}
        </button>
    );
};

export default NavButton;
