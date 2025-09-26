import { Box, Button, Typography } from "@mui/material";
import { Link } from "react-router-dom";

function App() {
  return (
    <Box
      sx={{
        minHeight: "100vh",
        minWidth: "100vw",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        background: "linear-gradient(135deg, #6a11cb 0%, #2575fc 100%)",
      }}
    >
      <Box
        sx={{
          p: { xs: 3, sm: 6 },
          borderRadius: 5,
          bgcolor: "white",
          boxShadow: "0 20px 50px rgba(0,0,0,0.15)",
          maxWidth: 450,
          width: "90%",
          textAlign: "center",
          transition: "transform 0.3s",
          "&:hover": {
            transform: "translateY(-5px)",
          },
        }}
      >
        <Typography
          variant="h4"
          fontWeight={700}
          gutterBottom
          sx={{ color: "#333" }}
        >
          Fikir/Öneri Havuzu
        </Typography>
        <Typography
          variant="body1"
          gutterBottom
          sx={{ color: "#555", mb: 4 }}
        >
          Çalışanlarınızın fikir ve önerilerini toplayın, değerlendirin ve
          uygulayın
        </Typography>

        <Box
          sx={{
            display: "flex",
            gap: 2,
            mt: 2,
            flexDirection: { xs: "column", sm: "row" },
            justifyContent: "center",
          }}
        >
          <Button
            variant="contained"
            component={Link}
            to="/login"
            size="large"
            sx={{
              width: { xs: "100%", sm: "45%" },
              background: "linear-gradient(45deg, #6a11cb 0%, #2575fc 100%)",
              color: "white",
              fontWeight: 600,
              borderRadius: 3,
              py: 1.5,
              "&:hover": {
                background: "linear-gradient(45deg, #2575fc 0%, #6a11cb 100%)",
              },
            }}
          >
            Giriş Yap
          </Button>
          <Button
            variant="outlined"
            component={Link}
            to="/register"
            size="large"
            sx={{
              width: { xs: "100%", sm: "45%" },
              borderWidth: 2,
              borderColor: "#6a11cb",
              color: "#6a11cb",
              fontWeight: 600,
              borderRadius: 3,
              py: 1.5,
              "&:hover": {
                borderColor: "#2575fc",
                color: "#2575fc",
              },
            }}
          >
            Kayıt Ol
          </Button>
        </Box>
      </Box>
    </Box>
  );
}

export default App;
