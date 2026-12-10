"use client"

import { useEditorState, type Editor } from "@tiptap/react"
import {
	AlignCenter,
	AlignJustify,
	AlignLeft,
	AlignRight,
	AArrowDown,
	AArrowUp,
	Bold,
	Italic,
	List,
	ListOrdered,
	Minus,
	Quote,
	Redo2,
	RemoveFormatting,
	Strikethrough,
	Underline,
	Undo2,
} from "lucide-react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { FONT_SIZES, parseFontSize, stepFontSize, DEFAULT_FONT_SIZE } from "./font-size"
import { LinkControl } from "./LinkControl"
import { ToolbarButton } from "./ToolbarButton"

const BLOCKS = [
	{ value: "paragraph", label: "Body text" },
	{ value: "2", label: "Heading" },
	{ value: "3", label: "Subheading" },
	{ value: "4", label: "Small heading" },
] as const

type HeadingLevel = 2 | 3 | 4

const ALIGNMENTS = [
	{ value: "left", label: "Align left", Icon: AlignLeft },
	{ value: "center", label: "Centre", Icon: AlignCenter },
	{ value: "right", label: "Align right", Icon: AlignRight },
	{ value: "justify", label: "Justify", Icon: AlignJustify },
] as const

const Divider = () => <Separator orientation="vertical" className="mx-1 h-6" />

export const EditorToolbar = ({ editor }: { editor: Editor }) => {
	const state = useEditorState({
		editor,
		selector: ({ editor: e }) => ({
			block: e.isActive("heading", { level: 2 })
				? "2"
				: e.isActive("heading", { level: 3 })
					? "3"
					: e.isActive("heading", { level: 4 })
						? "4"
						: "paragraph",
			fontSize: parseFontSize(e.getAttributes("textStyle").fontSize),
			bold: e.isActive("bold"),
			italic: e.isActive("italic"),
			underline: e.isActive("underline"),
			strike: e.isActive("strike"),
			bulletList: e.isActive("bulletList"),
			orderedList: e.isActive("orderedList"),
			blockquote: e.isActive("blockquote"),
			link: e.isActive("link"),
			align: (["center", "right", "justify"] as const).find((a) => e.isActive({ textAlign: a })) ?? "left",
			canUndo: e.can().undo(),
			canRedo: e.can().redo(),
		}),
	})

	const setBlock = (value: string) => {
		const chain = editor.chain().focus()
		if (value === "paragraph") chain.setParagraph().run()
		else chain.setHeading({ level: Number(value) as HeadingLevel }).run()
	}

	const setSize = (size: number) => {
		const chain = editor.chain().focus()
		if (size === DEFAULT_FONT_SIZE) chain.unsetFontSize().run()
		else chain.setFontSize(`${size}px`).run()
	}

	// Radix returns focus to the select trigger on close; send it back to the text instead.
	const refocusEditor = (event: Event) => {
		event.preventDefault()
		editor.commands.focus()
	}

	const setAlign = (value: (typeof ALIGNMENTS)[number]["value"]) => {
		const chain = editor.chain().focus()
		if (value === "left") chain.unsetTextAlign().run()
		else chain.setTextAlign(value).run()
	}

	return (
		<div role="toolbar" aria-label="Formatting" className="flex flex-wrap items-center gap-0.5 border-b border-border bg-bone/60 p-1">
			<ToolbarButton label="Undo" shortcut="Ctrl+Z" disabled={!state.canUndo} onClick={() => editor.chain().focus().undo().run()}>
				<Undo2 className="size-4" />
			</ToolbarButton>
			<ToolbarButton label="Redo" shortcut="Ctrl+Shift+Z" disabled={!state.canRedo} onClick={() => editor.chain().focus().redo().run()}>
				<Redo2 className="size-4" />
			</ToolbarButton>
			<Divider />

			<Select value={state.block} onValueChange={setBlock}>
				<SelectTrigger size="sm" aria-label="Text style" className="h-8 w-36 rounded-none">
					<SelectValue />
				</SelectTrigger>
				<SelectContent className="rounded-none" onCloseAutoFocus={refocusEditor}>
					{BLOCKS.map((block) => (
						<SelectItem key={block.value} value={block.value}>
							{block.label}
						</SelectItem>
					))}
				</SelectContent>
			</Select>
			<Divider />

			<ToolbarButton
				label="Smaller text"
				disabled={state.fontSize <= FONT_SIZES[0]}
				onClick={() => setSize(stepFontSize(state.fontSize, -1))}
			>
				<AArrowDown className="size-4" />
			</ToolbarButton>
			<Select value={String(state.fontSize)} onValueChange={(value) => setSize(Number(value))}>
				<SelectTrigger size="sm" aria-label="Text size" className="h-8 w-20 rounded-none font-mono text-xs">
					<SelectValue />
				</SelectTrigger>
				<SelectContent className="rounded-none" onCloseAutoFocus={refocusEditor}>
					{(FONT_SIZES.includes(state.fontSize as (typeof FONT_SIZES)[number]) ? FONT_SIZES : [...FONT_SIZES, state.fontSize].sort((a, b) => a - b)).map(
						(size) => (
							<SelectItem key={size} value={String(size)} className="font-mono text-xs">
								{size}px
							</SelectItem>
						),
					)}
				</SelectContent>
			</Select>
			<ToolbarButton
				label="Larger text"
				disabled={state.fontSize >= FONT_SIZES[FONT_SIZES.length - 1]}
				onClick={() => setSize(stepFontSize(state.fontSize, 1))}
			>
				<AArrowUp className="size-4" />
			</ToolbarButton>
			<Divider />

			<ToolbarButton label="Bold" shortcut="Ctrl+B" active={state.bold} onClick={() => editor.chain().focus().toggleBold().run()}>
				<Bold className="size-4" />
			</ToolbarButton>
			<ToolbarButton label="Italic" shortcut="Ctrl+I" active={state.italic} onClick={() => editor.chain().focus().toggleItalic().run()}>
				<Italic className="size-4" />
			</ToolbarButton>
			<ToolbarButton label="Underline" shortcut="Ctrl+U" active={state.underline} onClick={() => editor.chain().focus().toggleUnderline().run()}>
				<Underline className="size-4" />
			</ToolbarButton>
			<ToolbarButton label="Strikethrough" active={state.strike} onClick={() => editor.chain().focus().toggleStrike().run()}>
				<Strikethrough className="size-4" />
			</ToolbarButton>
			<Divider />

			{ALIGNMENTS.map(({ value, label, Icon }) => (
				<ToolbarButton
					key={value}
					label={label}
					active={state.align === value}
					onClick={() => setAlign(value)}
				>
					<Icon className="size-4" />
				</ToolbarButton>
			))}
			<Divider />

			<ToolbarButton label="Bulleted list" active={state.bulletList} onClick={() => editor.chain().focus().toggleBulletList().run()}>
				<List className="size-4" />
			</ToolbarButton>
			<ToolbarButton label="Numbered list" active={state.orderedList} onClick={() => editor.chain().focus().toggleOrderedList().run()}>
				<ListOrdered className="size-4" />
			</ToolbarButton>
			<ToolbarButton label="Quote" active={state.blockquote} onClick={() => editor.chain().focus().toggleBlockquote().run()}>
				<Quote className="size-4" />
			</ToolbarButton>
			<ToolbarButton label="Divider line" onClick={() => editor.chain().focus().setHorizontalRule().run()}>
				<Minus className="size-4" />
			</ToolbarButton>
			<Divider />

			<LinkControl editor={editor} active={state.link} />
			<ToolbarButton label="Clear formatting" onClick={() => editor.chain().focus().unsetAllMarks().unsetFontSize().clearNodes().run()}>
				<RemoveFormatting className="size-4" />
			</ToolbarButton>
		</div>
	)
}
