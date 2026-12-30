import { BASE_URL } from "@/config/config";
import Image from "next/image";
import Link from "next/link";

interface NewsDataInterface{
    name:string;
    date:string;
    image:string;
    slug:string;
    id:number;
}

const formatDate = (date: string) => {
    const d = new Date(date);
    const day = String(d.getDate()).padStart(2, "0");
    const month = d.toLocaleString("en-US", { month: "short" });
    const year = d.getFullYear();
    return `${day}.${month}.${year}`;
};

export default async function RelatedNews({data, parentSlug}:{data:NewsDataInterface[]; parentSlug?:any}) {
    const relatedNews = data;

    return (
        <div className="related_news">
            {relatedNews?.map((item)=>(
                <div key={item.id} className="related_news_box">
                    <div className="related_image">
                        <figure>
                            <Image src={item.image || "/images/placeholders/hapennig_gallery_placeholder.webp"} alt={item.name} loading="lazy" width={522} height={306} />
                        </figure>
                        {item?.date && (
                            <div className="related_date">
                                <p>{formatDate(item.date)}</p>
                            </div>
                        )}  
                        
                    </div>
                    <p dangerouslySetInnerHTML={{__html:item.name}} />
                    <Link
                        className="overlap_btn" 
                        href={`${BASE_URL}${parentSlug ? parentSlug : 'news-events'}/${item.slug}`}>test</Link>
                </div>
            ))}
            
        </div>
    )
}