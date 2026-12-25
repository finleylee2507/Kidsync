export const theme = {
    colors: {
        brand: ["#F0EEFF", "#DEDAFF", "#C0B8FF", "#A196FF", "#8577FF", "#7260FF", "#6147FF", "#5238E6", "#432DC0", "#352399"],
    },
    primaryColor: "brand",
    primaryShade: 6,
    defaultRadius: "md",
    headings: {fontFamily: "'Yeseva One', serif", fontWeight: 400},
    components: {
        InputWrapper: {styles: {label: {marginBottom: 6}}},
        Modal: {
            defaultProps: {radius: "lg"},
            styles: {title: {fontSize: 20, fontWeight: 700}},
        },
        Accordion: {styles: {item: {backgroundColor: "white"}}},
    },
};
