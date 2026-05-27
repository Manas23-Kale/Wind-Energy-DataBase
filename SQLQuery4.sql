ALTER PROCEDURE GetAllTurbines
    @PageNumber INT,
    @PageSize INT,
    @Location VARCHAR(100) = NULL,
    @Status VARCHAR(50) = NULL
AS
BEGIN

    SELECT *
    FROM turbines
    WHERE
        (@Location IS NULL OR location = @Location)
        AND
        (@Status IS NULL OR status = @Status)

    ORDER BY turbine_id

    OFFSET (@PageNumber - 1) * @PageSize ROWS

    FETCH NEXT @PageSize ROWS ONLY;

END;

EXEC GetAllTurbines
    @PageNumber = 1,
    @PageSize = 5,
    @Location = 'Pune',
    @Status = 'Active';