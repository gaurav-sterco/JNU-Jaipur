"use client"

interface Option {
    id: string | number
    name: string;
}

interface NewsFilterProps {
    departments?: Option[]
    department: string
    date: string
    onChange: (name: "department" | "date", value: string) => void
}

const getLastNYears = (n:number)=>{
    const currentYear = new Date().getFullYear();
    return Array.from({length:n}, (_, i)=>currentYear - i)
}

export default function NewsFilter({ departments = [], department, date, onChange }: NewsFilterProps) {
    const years = getLastNYears(10)

    return (
        <div className="faculty_filter school_events_filter">
            {departments?.length > 0 && (
                <div className="filter_Bx">
                    <div className="custom_select">
                        <select className="form-select" aria-label="Filter by Department" value={department} onChange={(e)=>onChange('department', e.target.value)}>
                            <option value="">Filter by Department</option>
                            {departments?.map((item)=>(
                                <option key={item.id} value={item.id}>{item.name}</option>
                            ))}
                        </select>
                    </div>
                </div>
            )}
            
            
            <div className="filter_Bx">
                <div className="custom_select">
                    <select className="form-select" aria-label="Filter by Year" value={date} onChange={(e)=>onChange('date', e.target.value)}>
                        <option value="">Filter by Year</option>
                        {years.map((y) => (
                            <option key={y} value={y}>{y}</option>
                        ))}
                    </select>
                </div>
            </div>
        </div>
    )
}