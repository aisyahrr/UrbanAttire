import { brands } from "../../../data/index";

const Brands: React.FC = () => {
  return (
    <section className="mx-auto w-full px-4 py-6 sm:py-8">
      <div className="grid grid-cols-2 items-center justify-items-center gap-x-6 gap-y-7 sm:grid-cols-6 sm:gap-x-3 sm:gap-y-9">
        {brands.map((data) => (
          <div key={data.id} className="flex w-full items-center justify-center">
            <img
              src={data.img}
              alt={`Brand ${data.id}`}
              className="h-auto w-full max-w-[150px] object-contain transition duration-300 hover:scale-105 sm:max-w-[230px]"
            />
          </div>
        ))}
      </div>
    </section>
  );
};

export default Brands;
