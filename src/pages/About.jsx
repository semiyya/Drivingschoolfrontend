
export default function About() {
  return (
    <>


      <div className="min-h-screen bg-gray-50 py-22 px-6">
        <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-10 items-center">

          <div className="relative mt-8 md:mt-0">
            <img
              src="/images/driving-main.jpg"
              alt="Driving Student"
              className="w-full h-auto rounded-lg shadow-lg"
            />

            <img
              src="/images/driving-small.jpg"
              alt="Instructor"
              className="w-40 h-40 object-cover rounded-lg shadow-lg absolute -top-6 -left-6 border-4 border-white"
            />
          </div>

          {/* Right Content Section */}
          <div>
            <p className="text-yellow-600 font-semibold uppercase mb-2">
              About Us
            </p>

            <h1 className="text-3xl md:text-4xl font-bold mb-6 leading-tight">
              We Help Students To Pass Test & Get A License On The First Try
            </h1>

            <p className="text-gray-600 mb-4">
              Drive Own provides professional training with certified
              instructors. We ensure that every student gains confidence,
              practical skills, and road safety knowledge.
            </p>

            <p className="text-gray-600 mb-6">
              With modern vehicles, flexible schedules, and real-time progress
              tracking, we guarantee the best learning experience for all our
              students.
            </p>

            {/* Features */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
              <div className="flex items-center gap-2">
                <span className="text-yellow-500">✔</span>
                <span>Fully Licensed</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-yellow-500">✔</span>
                <span>Online Tracking</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-yellow-500">✔</span>
                <span>Affordable Fee</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-yellow-500">✔</span>
                <span>Best Trainers</span>
              </div>
            </div>

            {/* Buttons */}
            <div className="flex gap-4">

              <div className="border border-yellow-500 px-6 py-3 rounded flex items-center gap-2 text-yellow-600 font-semibold">
                📞 +91 98765 43210
              </div>
            </div>

          </div>
        </div>
      </div>
    </>
  );
}
