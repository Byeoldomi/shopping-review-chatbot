import { Star, CheckCircle2, ArrowRight } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"
import { cn } from "@/lib/utils"

interface ReviewCardProps {
    name: string
    rating: number
    date: string
    content: string
    highlight: string
    relevance: number
    isVerified: boolean
    avatarColor: string
}

export function ReviewCard({
    name,
    rating,
    date,
    content,
    highlight,
    relevance,
    isVerified,
    avatarColor,
}: ReviewCardProps) {
    return (
        <Card className="p-4 bg-white border-gray-100 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2">
                    <div className={cn("flex items-center justify-center w-8 h-8 rounded-full text-xs font-bold", avatarColor)}>
                        {name.split(" ").map((n) => n[0]).join("")}
                    </div>
                    <div>
                        <div className="flex items-center gap-2">
                            <span className="font-semibold text-sm text-gray-900">{name}</span>
                            {isVerified && (
                                <span className="flex items-center text-[10px] text-gray-500 bg-gray-100 px-1.5 py-0.5 rounded-full">
                                    <CheckCircle2 className="w-3 h-3 mr-1 text-green-500" />
                                    구매 인증
                                </span>
                            )}
                        </div>
                        <div className="flex items-center gap-1">
                            {Array.from({ length: 5 }).map((_, i) => (
                                <Star
                                    key={i}
                                    className={cn("w-3 h-3", i < rating ? "fill-yellow-400 text-yellow-400" : "text-gray-200")}
                                />
                            ))}
                        </div>
                    </div>
                </div>
                <Badge variant="secondary" className="bg-green-50 text-green-700 hover:bg-green-100 border-green-100 gap-1">
                    <CheckCircle2 className="w-3 h-3" />
                    높은 관련성 ({relevance}%)
                </Badge>
            </div>

            <div className="text-sm text-gray-600 leading-relaxed mb-3">
                "{content.split(highlight).map((part, i, arr) => (
                    <span key={i}>
                        {part}
                        {i < arr.length - 1 && (
                            <span className="bg-blue-50 text-blue-700 font-medium px-0.5 rounded">
                                {highlight}
                            </span>
                        )}
                    </span>
                ))}"
            </div>

            <div className="flex items-center justify-between text-xs text-gray-400">
                <span>리뷰 작성일: {date}</span>
                <button className="flex items-center gap-1 hover:text-gray-600 transition-colors">
                    전체 리뷰 보기 <ArrowRight className="w-3 h-3" />
                </button>
            </div>
        </Card>
    )
}
