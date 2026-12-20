import Slider from "react-slick";
import { event } from "../../../data/index";

const Event: React.FC = () => {
  const sliderSettings = {
    dots: false,
    infinite: true,
    speed: 800,
    slidesToShow: 1,
    autoplay: true,
    autoplaySpeed: 3000,
    cssEase: "ease-in-out",
    pauseOnHover: true,
    pauseOnFocus: true,
  };

  return (
    <div className="overflow-hidden rounded-xl px-2 sm:px-4">
      <div className="container mx-auto">
        <Slider {...sliderSettings}>
          {event.map((data) => (
            <div key={data.id}>
              <div
                className="relative mx-2 my-4 aspect-[1300/313] rounded-md sm:mx-6 sm:my-6 lg:mx-10 lg:my-10"
                style={{
                  backgroundImage: `url(${data.background || ""})`,
                  backgroundSize: "cover",
                  backgroundPosition: "center",
                }}
              >
                <img
                  src={data.img}
                  alt="Promo"
                  className="absolute inset-y-0 left-0 z-10 h-full w-auto max-w-none object-contain drop-shadow-[-8px_4px_6px_rgba(0,0,0,.4)]"
                />
              </div>
            </div>
          ))}
        </Slider>
      </div>
    </div>
  );
};

export default Event;
