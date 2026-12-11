import { Column, Hr, Row, Section, Text } from "@react-email/components"
import { formatNaira, type Kobo } from "@/lib/money"

export type OrderEmailLine = { name: string; size: string | null; quantity: number; lineTotal: Kobo }

export type OrderEmailData = {
	orderId: string
	customerName: string | null
	lines: OrderEmailLine[]
	total: Kobo
	address: string | null
	phone: string | null
}

const label = "m-0 text-[11px] uppercase tracking-[0.08em] text-[#6E6A64]"
const body = "m-0 text-[14px] leading-6 text-[#0B0B0B]"

/** Order number, line items, total and delivery address: shared by every order email. */
export const OrderSummary = ({ order }: { order: OrderEmailData }) => (
	<Section className="my-6 border border-solid border-[#0B0B0B1F] px-4 py-3">
		<Text className={label}>Order {order.orderId}</Text>
		<Hr className="my-3 border-[#0B0B0B1F]" />
		{order.lines.map((line, index) => (
			<Row key={`${line.name}-${line.size}-${index}`} className="mb-2">
				<Column>
					<Text className={body}>
						{line.name}
						{line.size ? ` · ${line.size}` : ""} × {line.quantity}
					</Text>
				</Column>
				<Column align="right">
					<Text className={body}>{formatNaira(line.lineTotal)}</Text>
				</Column>
			</Row>
		))}
		<Hr className="my-3 border-[#0B0B0B1F]" />
		<Row>
			<Column>
				<Text className={`${body} font-semibold`}>Total paid</Text>
			</Column>
			<Column align="right">
				<Text className={`${body} font-semibold`}>{formatNaira(order.total)}</Text>
			</Column>
		</Row>
		{order.address ? (
			<>
				<Hr className="my-3 border-[#0B0B0B1F]" />
				<Text className={label}>Delivering to</Text>
				<Text className={body}>{order.address}</Text>
				{order.phone ? <Text className={body}>{order.phone}</Text> : null}
			</>
		) : null}
	</Section>
)
