type ButtonProps = {
    label: string;
    loadingLabel?: string;
    disabled?: boolean;
    type?: "button" | "submit" | "reset";
    isLoading?: boolean;
    onClick?: () => void;
};

export const Button = ({ label, loadingLabel, disabled = false, type = "button", onClick, isLoading = false }: ButtonProps) => {
    return (
        <button type={type} disabled={disabled || isLoading} onClick={onClick}>
            {!isLoading ? label : (loadingLabel ?? label)}
        </button>
    );
};