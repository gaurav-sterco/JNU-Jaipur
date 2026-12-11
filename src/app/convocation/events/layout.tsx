import '@/styles/inner.css'
import '@/app/(common)/(inner)/(happenings)/happenings.css'
import '@/styles/convocation/convocation-home.css'

export default function ConvocationPageLayout({ children }: Readonly<{ children: React.ReactNode }>) {
    return (
        <>{children}</>
    )
}