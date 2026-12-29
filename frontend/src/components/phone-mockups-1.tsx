import { ImageItem, PhoneCarousel } from "@/components/phone-carousel";

const easytalkScreens: ImageItem[] = [
  {
    src: "/screen-tutor.png",
    alt: "EasyTalk AI Tutor on mobile",
  },
  {
    src: "/screen-lessons.png",
    alt: "EasyTalk Lessons Path on mobile",
  },
  {
    src: "/screen-skills.png",
    alt: "EasyTalk AI Tutor Skills Menu on mobile",
  },
];

export default function PhoneMockupBasic() {
  return <PhoneCarousel images={easytalkScreens} />;
}
