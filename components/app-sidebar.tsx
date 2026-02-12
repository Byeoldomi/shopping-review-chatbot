"use client"

import * as React from "react"
import {
    ArchiveX,
    Command,
    File,
    Inbox,
    Send,
    Trash2,
    Plus,
    Settings,
    User,
    MessageSquare,
    ShoppingBag,
    Sparkles,
    History
} from "lucide-react"

import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarGroupContent,
    SidebarGroupLabel,
    SidebarHeader,
    SidebarInput,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarRail,
    SidebarSeparator,
} from "@/components/ui/sidebar"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

// This is sample data.
const data = {
    user: {
        name: "홍길동",
        email: "프로 플랜",
        avatar: "/avatars/shadcn.jpg",
    },
    history: [
        {
            label: "오늘",
            items: [
                {
                    title: "배터리 수명 관련 우려 사항",
                    url: "#",
                    icon: MessageSquare,
                    isActive: true,
                },
                {
                    title: "2세대 제품과 비교 분석",
                    url: "#",
                    icon: MessageSquare,
                    isActive: false,
                }
            ]
        },
        {
            label: "어제",
            items: [
                {
                    title: "노이즈 캔슬링 품질 확인",
                    url: "#",
                    icon: MessageSquare,
                    isActive: false,
                },
                {
                    title: "배송 지연 사례 분석",
                    url: "#",
                    icon: MessageSquare,
                    isActive: false,
                },
                {
                    title: "고객 지원 피드백 요약",
                    url: "#",
                    icon: MessageSquare,
                    isActive: false,
                }
            ]
        }

    ],
}

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
    return (
        <Sidebar {...props} className="border-r border-gray-100 bg-gray-50/50">
            <SidebarHeader className="p-4">
                <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
                    <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-blue-100 text-blue-600">
                        <ShoppingBag className="size-4" />
                    </div>
                    <div className="grid flex-1 text-left text-sm leading-tight">
                        <span className="truncate font-semibold">분석 중</span>
                        <span className="truncate text-xs text-gray-500">이어버즈 프로</span>
                    </div>
                    <Settings className="ml-auto size-4 text-gray-400 hover:text-gray-600 cursor-pointer" />
                </div>
                <Button className="w-full justify-start gap-2 bg-blue-600 hover:bg-blue-700 text-white shadow-sm mt-2" size="lg">
                    <Plus className="size-4" />
                    새로운 분석
                </Button>
            </SidebarHeader>
            <SidebarContent className="px-2">
                {data.history.map((group) => (
                    <SidebarGroup key={group.label}>
                        <SidebarGroupLabel className="text-xs font-medium text-gray-400 uppercase tracking-wider px-2 py-2">
                            {group.label}
                        </SidebarGroupLabel>
                        <SidebarGroupContent>
                            <SidebarMenu>
                                {group.items.map((item) => (
                                    <SidebarMenuItem key={item.title}>
                                        <SidebarMenuButton asChild isActive={item.isActive} className="text-gray-600 hover:text-gray-900 hover:bg-gray-100/80 data-[active=true]:bg-blue-50 data-[active=true]:text-blue-700 data-[active=true]:font-medium transition-all duration-200">
                                            <a href={item.url}>
                                                <item.icon className="size-4 opacity-70" />
                                                <span className="truncate">{item.title}</span>
                                            </a>
                                        </SidebarMenuButton>
                                    </SidebarMenuItem>
                                ))}
                            </SidebarMenu>
                        </SidebarGroupContent>
                    </SidebarGroup>
                ))}
            </SidebarContent>
            <SidebarFooter className="p-4">
                <div className="flex items-center gap-2.5 rounded-xl border border-gray-100 bg-white p-3 shadow-sm hover:bg-gray-50 transition-colors cursor-pointer">
                    <Avatar className="h-9 w-9 border border-gray-100">
                        <AvatarImage src="/placeholder-user.jpg" alt="User" />
                        <AvatarFallback className="bg-orange-100 text-orange-600">홍</AvatarFallback>
                    </Avatar>
                    <div className="grid flex-1 text-left text-sm leading-tight">
                        <span className="truncate font-medium text-gray-900">{data.user.name}</span>
                        <span className="truncate text-xs text-green-600 font-medium">{data.user.email}</span>
                    </div>
                    <Settings className="ml-auto size-4 text-gray-400" />
                </div>
            </SidebarFooter>
            <SidebarRail />
        </Sidebar>
    )
}
