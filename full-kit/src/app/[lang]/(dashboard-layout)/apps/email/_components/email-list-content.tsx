"use client"

import { useEffect } from "react"
import { useParams, usePathname, useRouter, useSearchParams } from "next/navigation"
import { useMedia } from "react-use"

import { useEmailContext } from "../_hooks/use-email-context"
import { CardContent } from "@/components/ui/card"
import { EmailListContentDesktop } from "./email-list-content-desktop"
import { EmailListContentHeader } from "./email-list-content-header"
import { EmailListContentMobile } from "./email-list-content-mobile"

export function EmailListContent() {
  const {
    emailState,
    handleGetFilteredEmails,
    handleGetFilteredEmailsBySearchTerm,
  } = useEmailContext()
  const params = useParams()
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const isMediumOrSmaller = useMedia("(max-width: 767px)")

  const rawPage = searchParams.get("page")
  const page = rawPage ? parseInt(rawPage) : 1
  const filter = params.filter as string
  const searchTerm = searchParams.get("search") ?? ""

  useEffect(() => {
    if (searchTerm) {
      handleGetFilteredEmailsBySearchTerm(searchTerm, filter, page)
    } else {
      handleGetFilteredEmails(filter, page)
    }
  }, [
    page,
    filter,
    searchTerm,
    handleGetFilteredEmails,
    handleGetFilteredEmailsBySearchTerm,
  ])

  useEffect(() => {
    if (rawPage === null && emailState.currentPage === 1) return
    const parsedPage = rawPage ? parseInt(rawPage) : NaN
    if (parsedPage !== emailState.currentPage) {
      const newParams = new URLSearchParams(searchParams.toString())
      newParams.set("page", String(emailState.currentPage))
      router.replace(`${pathname}?${newParams.toString()}`)
    }
  }, [rawPage, emailState.currentPage, searchParams, router, pathname])

  return (
    <CardContent className="flex-1 h-full flex flex-col p-0">
      <EmailListContentHeader />
      {isMediumOrSmaller ? (
        <EmailListContentMobile />
      ) : (
        <EmailListContentDesktop />
      )}
    </CardContent>
  )
}
