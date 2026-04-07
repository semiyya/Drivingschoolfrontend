import { motion } from "framer-motion";
import Home from "./Home";
import About from "./About";
import OurTeam from "./OurTeam";
import Contact from "./Contact";

const sectionVariants = {
    hidden: { opacity: 0, y: 50 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: "easeOut" } }
};

export default function LandingPage() {
    return (
        <motion.div
            initial="hidden"
            animate="visible"
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}

        >
            <section id="home">
                <br/>
                <Home />
            </section>

            <motion.section
                id="about"
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.2 }}
                variants={sectionVariants}
            >
                <br/><br/>
                <About />
            </motion.section>

            <motion.section
                id="ourteam"
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.2 }}
                variants={sectionVariants}
            >
                  <br/><br/>
                <OurTeam />
            </motion.section>

            <motion.section
                id="contact"
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.2 }}
                variants={sectionVariants}
            >
                  <br/><br/>
                <Contact />
            </motion.section>
        </motion.div>
    );
}
