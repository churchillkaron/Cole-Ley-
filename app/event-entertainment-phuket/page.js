import Link from 'next/link'
import Image from 'next/image'
import PublicNav from '../components/PublicNav'
import PublicFooter from '../components/PublicFooter'
import PublicServiceSchema from '../components/PublicServiceSchema'

const url = '/event-entertainment-phuket'
const title = 'Event Entertainment in Phuket'
const description = 'Book Cole Ley as a solo singer, duo or live band for a Phuket gala, villa party or wedding. Explore options and request availability for your date.'
export const metadata = {
  title, description, alternates: { canonical: url },
  openGraph: { title, description, url, images: ['/cole-event-corporate.png'] },
}

const occasions = [
  ['Corporate events', '/corporate-event-live-music-phuket', 'For a gala dinner, start with a quiet welcome set. Send the awards schedule so the band can leave room for speeches and come back for dancing.'],
  ['Private parties', '/private-party-live-music-phuket', 'For a villa birthday, a singer and guitarist can play close to the guests. Check the venue’s sound curfew before choosing a late dance set.'],
  ['Weddings', '/wedding-entertainment-phuket', 'Choose a song for the walk down the aisle and another for the first dance. If the ceremony and dinner are in different spaces, tell us how far apart they are.'],
]

export default function EventEntertainment() {
  return (
    <main className="min-h-screen bg-black text-white">
      <PublicNav />
      <PublicServiceSchema name={title} description={description} url={url} serviceType="Live event entertainment" image="/cole-event-corporate.png" />
      <div className="mx-auto max-w-7xl px-6 pt-36 pb-20 md:px-16">
        <section className="grid items-center gap-10 lg:grid-cols-2">
          <div>
            <p className="text-sm uppercase tracking-widest text-amber-200">Cole Ley · Live music</p>
            <h1 className="my-6 font-serif text-5xl md:text-7xl">{title}</h1>
            <p className="mb-8 text-lg leading-8 text-white/80">Want guests to talk over cocktails and dance after dinner? Book Cole Ley for solo vocals, an acoustic duo or a full band. Tell us when you want the room to change pace.</p>
            <Link href="/booking" className="inline-block rounded-full bg-amber-100 px-6 py-4 font-medium text-black">Check your event date</Link>
          </div>
          <Image src="/cole-event-corporate.png" width={900} height={700} alt="Corporate event entertainment" className="w-full rounded-xl object-cover" />
        </section>
        <section className="my-16 grid gap-8 md:grid-cols-3">
          {occasions.map(([name, href, copy]) => (
            <article key={href} className="border-t border-white/25 pt-6">
              <h2 className="mb-4 font-serif text-3xl text-amber-100"><Link href={href}>{name} ↗</Link></h2>
              <p className="leading-7 text-white/80">{copy}</p>
            </article>
          ))}
        </section>
        <h2 className="font-serif text-3xl">What to send with your enquiry</h2>
        <p className="mt-4 max-w-2xl leading-7 text-white/80">Include your date, Phuket venue, guest count, preferred set times and any sound equipment the venue provides. If you’re still choosing a lineup, <Link className="underline" href="/music">watch Cole perform</Link> or <Link className="underline" href="/performance-formats">compare performance formats</Link> before you <Link className="underline" href="/booking">request a quote</Link>.</p>
      </div>
      <PublicFooter />
    </main>
  )
}
