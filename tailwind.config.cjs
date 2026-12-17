module.exports = {
  darkMode: "class",
  content: ["./src/**/*.{tsx,ts}"],
  theme: {
    extend: {
      colors: Object.fromEntries(
        "primary background foreground secondary muted accent border input ring card primary-foreground muted-foreground accent-foreground card-foreground"
          .split(" ")
          .map((k) => [
            k,
            "color-mix(in srgb, var(--" +
              k +
              ") calc(<alpha-value> * 100%), transparent)",
          ]),
      ),
    },
  },
};
