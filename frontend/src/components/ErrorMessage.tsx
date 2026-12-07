type ErrorMessageProps = {
    message : string 
}

export const ErrorMessage = ({message} : ErrorMessageProps) => {
    return <p role="alert">{message}</p>
}