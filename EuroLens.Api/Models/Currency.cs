// A currency, the period it has data for (first and last date with a rate), and whether it is still active
public record Currency(string Code, DateOnly FirstDate, DateOnly LastDate, bool IsActive);
