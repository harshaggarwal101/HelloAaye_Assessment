const testimonials = [
  {
    quote:
      "FlowCRM helped us organize our sales pipeline and reduce manual follow-ups by nearly 40%.",
    name: "Sarah Johnson",
    role: "Sales Director",
    company: "NovaTech",
    image: "https://randomuser.me/api/portraits/women/44.jpg",
  },
  {
    quote:
      "The interface is incredibly intuitive. Our team was up and running in less than a day.",
    name: "Michael Chen",
    role: "Founder",
    company: "BrightLabs",
    image: "https://randomuser.me/api/portraits/men/32.jpg",
  },
  {
    quote:
      "Everything from lead tracking to reporting feels effortless. It's become part of our daily workflow.",
    name: "Emily Davis",
    role: "Operations Manager",
    company: "PixelForge",
    image: "https://randomuser.me/api/portraits/women/68.jpg",
  },
];

const Testimonials = () => {
  return (
    <section
      id="testimonials"
      className="bg-zinc-50 py-16 transition-colors duration-300 dark:bg-zinc-900 sm:py-20 lg:py-28"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Heading */}
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-zinc-500 dark:text-zinc-400 sm:text-sm">
            Testimonials
          </p>

          <h2 className="mt-4 text-3xl font-semibold tracking-tight text-zinc-950 dark:text-white sm:text-4xl lg:text-5xl">
            Loved by growing teams.
          </h2>

          <p className="mt-5 text-base leading-7 text-zinc-600 dark:text-zinc-400 sm:mt-6 sm:text-lg sm:leading-8">
            See how businesses are using FlowCRM to build stronger customer
            relationships and close more deals.
          </p>
        </div>

        {/* Cards */}
        <div className="mt-14 grid grid-cols-1 gap-6 sm:mt-16 md:grid-cols-2 lg:mt-20 lg:grid-cols-3 lg:gap-8">
          {testimonials.map((testimonial) => (
            <div
              key={testimonial.name}
              className="flex h-full flex-col rounded-3xl border border-zinc-200 bg-white p-6 transition-all duration-300 hover:-translate-y-1 hover:border-zinc-300 hover:shadow-lg dark:border-zinc-700 dark:bg-zinc-900/70 dark:hover:border-zinc-600 sm:p-8"
            >
              {/* Quote Icon */}
              <span className="text-5xl font-serif leading-none text-zinc-300 dark:text-zinc-600">
                "
              </span>

              {/* Quote */}
              <p className="mt-4 flex-grow text-base leading-7 text-zinc-700 dark:text-zinc-300 sm:text-lg sm:leading-8">
                {testimonial.quote}
              </p>

              {/* Author */}
              <div className="mt-8 flex items-center gap-4 border-t border-zinc-200 pt-6 dark:border-zinc-700">
                <img
                  src={testimonial.image}
                  alt={testimonial.name}
                  className="h-14 w-14 rounded-full border border-zinc-200 object-cover dark:border-zinc-700"
                />

                <div>
                  <h4 className="font-semibold text-zinc-900 dark:text-white">
                    {testimonial.name}
                  </h4>

                  <p className="text-sm text-zinc-500 dark:text-zinc-400">
                    {testimonial.role}
                  </p>

                  <p className="text-sm font-medium text-zinc-800 dark:text-zinc-300">
                    {testimonial.company}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Testimonials;
