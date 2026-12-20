
export async function GET() {
  try {
    const latitude = 12.8;
    const longitude = 74.8;

    const url = new URL(
      "https://marine-api.open-meteo.com/v1/marine"
    );

    url.searchParams.set("latitude", latitude);
    url.searchParams.set("longitude", longitude);
    url.searchParams.set(
      "current",
      "wave_height,wave_direction,wave_period,sea_surface_temperature"
    );
    url.searchParams.set("timezone", "Asia/Kolkata");
    url.searchParams.set("cell_selection", "sea");

    const response = await fetch(url.toString(), {
      cache: "no-store",
    });

    if (!response.ok) {
      throw new Error("Marine API request failed");
    }

    const data = await response.json();

    if (!data.current) {
      throw new Error("Marine data unavailable");
    }

    return Response.json({
      success: true,
      location: "Mangaluru, Karnataka",
      coordinates: {
        latitude: data.latitude,
        longitude: data.longitude,
      },
      current: {
        time: data.current.time,
        waveHeight: data.current.wave_height,
        waveDirection: data.current.wave_direction,
        wavePeriod: data.current.wave_period,
        seaTemperature: data.current.sea_surface_temperature,
      },
      units: data.current_units,
      source: "Open-Meteo Marine API",
    });
  } catch (error) {
    console.error("Marine API Error:", error);

    return Response.json(
      {
        success: false,
        error: "Unable to fetch marine conditions right now.",
      },
      { status: 500 }
    );
  }
}
