"use client"

import { useEffect, useRef } from "react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { useDebounce } from "react-use"
import { Search } from "lucide-react"

import type { EmailListSearchFormType } from "../types"

import { EmailListSearchSchema } from "../_schemas/email-list-search-schema"

import { Form, FormControl, FormField, FormItem } from "@/components/ui/form"
import { Input } from "@/components/ui/input"

export function EmailListSearchForm() {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const isMountedRef = useRef(true)

  const searchTermFromUrl = searchParams.get("search") ?? ""

  const form = useForm<EmailListSearchFormType>({
    resolver: zodResolver(EmailListSearchSchema),
    defaultValues: {
      term: searchTermFromUrl,
    },
  })

  const watchedTerm = form.watch("term")

  useEffect(() => {
    isMountedRef.current = true
    return () => {
      isMountedRef.current = false
    }
  }, [])

  useDebounce(
    () => {
      if (!isMountedRef.current) return
      const params = new URLSearchParams(searchParams.toString())
      if (watchedTerm.trim()) {
        params.set("search", watchedTerm.trim())
      } else {
        params.delete("search")
      }
      params.set("page", "1")
      router.replace(`${pathname}?${params.toString()}`)
    },
    300,
    [watchedTerm]
  )

  useEffect(() => {
    if (searchTermFromUrl !== form.getValues("term")) {
      form.reset({ term: searchTermFromUrl })
    }
  }, [searchTermFromUrl, form])

  return (
    <Form {...form}>
      <form className="grow">
        <FormField
          control={form.control}
          name="term"
          render={({ field }) => (
            <FormItem className="relative space-y-0">
              <Search className="absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <FormControl>
                <Input
                  className="w-full bg-muted ps-9"
                  placeholder="Search..."
                  type="search"
                  {...field}
                />
              </FormControl>
            </FormItem>
          )}
        />
      </form>
    </Form>
  )
}
