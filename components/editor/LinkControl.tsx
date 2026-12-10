"use client"

import { useState, type FormEvent } from "react"
import type { Editor } from "@tiptap/react"
import { Link2, Unlink } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Toggle } from "@/components/ui/toggle"

const normaliseUrl = (raw: string) => {
	const url = raw.trim()
	if (!url) return ""
	return /^(https?:|mailto:|tel:)/i.test(url) ? url : `https://${url}`
}

/** Add, edit or remove a link on the selected text. */
export const LinkControl = ({ editor, active }: { editor: Editor; active: boolean }) => {
	const [open, setOpen] = useState(false)
	const [url, setUrl] = useState("")

	const openChange = (next: boolean) => {
		if (next) setUrl(String(editor.getAttributes("link").href ?? ""))
		setOpen(next)
	}

	const apply = (event: FormEvent) => {
		event.preventDefault()
		const href = normaliseUrl(url)
		const chain = editor.chain().focus().extendMarkRange("link")
		if (href) chain.setLink({ href }).run()
		else chain.unsetLink().run()
		setOpen(false)
	}

	return (
		<Popover open={open} onOpenChange={openChange}>
			<PopoverTrigger asChild>
				<Toggle size="sm" pressed={active} aria-label="Link" className="size-8 rounded-none p-0">
					<Link2 className="size-4" />
				</Toggle>
			</PopoverTrigger>
			<PopoverContent align="start" className="w-80 rounded-none p-3">
				<form onSubmit={apply} className="flex gap-2">
					<Input
						autoFocus
						value={url}
						onChange={(event) => setUrl(event.target.value)}
						placeholder="https://"
						aria-label="Link address"
						className="rounded-none"
					/>
					<Button type="submit" size="sm" className="rounded-none">
						Apply
					</Button>
					{active ? (
						<Button
							type="button"
							size="sm"
							variant="outline"
							aria-label="Remove link"
							className="rounded-none"
							onClick={() => {
								editor.chain().focus().extendMarkRange("link").unsetLink().run()
								setOpen(false)
							}}
						>
							<Unlink className="size-4" />
						</Button>
					) : null}
				</form>
			</PopoverContent>
		</Popover>
	)
}
