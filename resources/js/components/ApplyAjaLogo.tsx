type ApplyAjaLogoProps = {
    className?: string;
};

export default function ApplyAjaLogo({
    className = 'h-7 w-auto',
}: ApplyAjaLogoProps) {
    return (
        <img
            src="/images/logo/applyaja-lockup-light.svg"
            alt="ApplyAja!"
            className={className}
        />
    );
}
