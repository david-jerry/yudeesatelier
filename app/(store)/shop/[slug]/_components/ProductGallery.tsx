import Image from "next/image"
import type { ProductImageDTO } from "@/types/store"
import { Carousel, CarouselContent, CarouselItem } from "@/components/ui/carousel"

/** Vertical stack on desktop, swipe carousel on mobile (DESIGN.md §6). */
export const ProductGallery = ({ images, name }: { images: ProductImageDTO[]; name: string }) => {
	if (images.length === 0) {
		return <div className="aspect-[4/5] bg-bone" aria-label={`${name}: photo coming soon`} />
	}
	return (
		<>
			<div className="lg:hidden">
				<Carousel opts={{ loop: images.length > 1 }} aria-label={`${name} photos`}>
					<CarouselContent className="ml-0">
						{images.map((image, index) => (
							<CarouselItem key={image.url} className="pl-0">
								<div className="relative aspect-[4/5] bg-bone">
									<Image
										src={image.url}
										alt={`${image.alt}, photo ${index + 1} of ${images.length}`}
										fill
										priority={index === 0}
										sizes="100vw"
										className="object-cover"
									/>
								</div>
							</CarouselItem>
						))}
					</CarouselContent>
				</Carousel>
				{images.length > 1 ? (
					<p className="label mt-3 text-center">Swipe for {images.length} photos</p>
				) : null}
			</div>
			<ul className="hidden gap-2 lg:grid">
				{images.map((image, index) => (
					<li key={image.url} className="relative aspect-[4/5] bg-bone">
						<Image
							src={image.url}
							alt={`${image.alt}, photo ${index + 1} of ${images.length}`}
							fill
							priority={index === 0}
							sizes="(min-width: 1024px) 58vw, 100vw"
							className="object-cover"
						/>
					</li>
				))}
			</ul>
		</>
	)
}
