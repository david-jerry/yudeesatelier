"use client"

import { useEffect } from "react"
import { EditorContent, useEditor } from "@tiptap/react"
import StarterKit from "@tiptap/starter-kit"
import TextAlign from "@tiptap/extension-text-align"
import { FontSize, TextStyle } from "@tiptap/extension-text-style"
import { Placeholder } from "@tiptap/extensions"
import { cn } from "@/lib/utils"
import { EditorToolbar } from "./EditorToolbar"

type RichTextEditorProps = {
	value: string
	onChange: (html: string) => void
	onBlur?: () => void
	placeholder?: string
	id?: string
	invalid?: boolean
	className?: string
}

const isEmptyDoc = (html: string) => html === "<p></p>" || html.trim() === ""

/**
 * Rich-text editor (Tiptap) for product descriptions. Emits HTML; the server sanitises
 * it again on read (lib/sanitize.ts), so only the formats offered here survive.
 */
export const RichTextEditor = ({ value, onChange, onBlur, placeholder = "Write something…", id, invalid, className }: RichTextEditorProps) => {
	const editor = useEditor({
		// The dashboard renders on the client; skip the first server render to avoid a hydration mismatch.
		immediatelyRender: false,
		extensions: [
			StarterKit.configure({
				heading: { levels: [2, 3, 4] },
				link: { openOnClick: false, autolink: true, defaultProtocol: "https" },
				code: false,
				codeBlock: false,
			}),
			TextStyle,
			FontSize,
			TextAlign.configure({ types: ["heading", "paragraph"] }),
			Placeholder.configure({ placeholder }),
		],
		content: value || "",
		editorProps: {
			attributes: {
				...(id ? { id } : {}),
				"aria-label": placeholder,
				...(invalid ? { "aria-invalid": "true" } : {}),
				class: "rich-text min-h-56 px-4 py-3 outline-none",
			},
		},
		onUpdate: ({ editor: e }) => {
			const html = e.getHTML()
			onChange(isEmptyDoc(html) ? "" : html)
		},
		onBlur: () => onBlur?.(),
	})

	// Load content set from outside (e.g. the edit form filling in a saved product),
	// but never while someone is typing.
	useEffect(() => {
		if (!editor || editor.isFocused) return
		const current = editor.getHTML()
		if ((value || "") !== (isEmptyDoc(current) ? "" : current)) {
			editor.commands.setContent(value || "", { emitUpdate: false })
		}
	}, [editor, value])

	if (!editor) {
		return <div className={cn("min-h-[17.5rem] border border-border bg-card", className)} aria-busy="true" />
	}

	return (
		<div
			className={cn(
				"border border-border bg-card focus-within:border-foreground",
				invalid && "border-destructive",
				className,
			)}
		>
			<EditorToolbar editor={editor} />
			<EditorContent editor={editor} />
		</div>
	)
}
