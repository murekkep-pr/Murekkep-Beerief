using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Murekkep.Application.DTOs;
using Murekkep.Application.Interfaces;

namespace Murekkep.Api.Controllers;

[Authorize]
[ApiController]
[Route("api/v1/briefs")]
public class BriefsController : ControllerBase
{
    private readonly IBriefService _briefService;

    public BriefsController(IBriefService briefService)
    {
        _briefService = briefService;
    }

    private int CurrentUserId => int.Parse(User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)!.Value);
    private string CurrentUserRole => User.FindFirst(System.Security.Claims.ClaimTypes.Role)?.Value ?? "";

    // GET /api/v1/briefs
    [HttpGet]
    public async Task<ActionResult<PagedResult<BriefSummaryDto>>> GetBriefs([FromQuery] int page = 1, [FromQuery] int pageSize = 20, [FromQuery] string? search = null, [FromQuery] string? status = null, [FromQuery] int? clientId = null)
    {
        var result = await _briefService.GetBriefsAsync(page, pageSize, search, status, clientId, CurrentUserId, CurrentUserRole);
        return Ok(result);
    }

    // GET /api/v1/briefs/completed
    [HttpGet("completed")]
    public async Task<ActionResult<PagedResult<BriefSummaryDto>>> GetCompleted([FromQuery] int page = 1, [FromQuery] int pageSize = 20)
    {
        var result = await _briefService.GetCompletedAsync(page, pageSize, CurrentUserId, CurrentUserRole);
        return Ok(result);
    }

    // GET /api/v1/briefs/pending-approval
    [HttpGet("pending-approval")]
    [Authorize(Roles = "Admin,ClientManager,Coordinator")]
    public async Task<ActionResult<List<BriefSummaryDto>>> GetPendingApproval()
    {
        var items = await _briefService.GetPendingApprovalAsync();
        return Ok(items);
    }

    // GET /api/v1/briefs/my-tasks
    [HttpGet("my-tasks")]
    public async Task<ActionResult<List<MyTaskDto>>> GetMyTasks()
    {
        var items = await _briefService.GetMyTasksAsync(CurrentUserId);
        return Ok(items);
    }

    // GET /api/v1/briefs/{id}
    [HttpGet("{id}")]
    public async Task<ActionResult<BriefDetailDto>> GetById(int id)
    {
        try
        {
            var dto = await _briefService.GetByIdAsync(id, CurrentUserId, CurrentUserRole);
            return Ok(dto);
        }
        catch (KeyNotFoundException)
        {
            return NotFound();
        }
        catch (UnauthorizedAccessException)
        {
            return Forbid();
        }
    }

    // POST /api/v1/briefs
    [HttpPost]
    [Authorize(Roles = "Admin,ClientManager,Coordinator")]
    public async Task<ActionResult<BriefDetailDto>> Create([FromBody] CreateBriefRequest req)
    {
        try
        {
            var result = await _briefService.CreateAsync(req, CurrentUserId);
            return CreatedAtAction(nameof(GetById), new { id = result.Id }, result);
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    // PUT /api/v1/briefs/{id}
    [HttpPut("{id}")]
    [Authorize(Roles = "Admin,ClientManager,Coordinator")]
    public async Task<IActionResult> Update(int id, [FromBody] UpdateBriefRequest req)
    {
        try
        {
            await _briefService.UpdateAsync(id, req);
            return NoContent();
        }
        catch (KeyNotFoundException)
        {
            return NotFound();
        }
    }

    // PATCH /api/v1/briefs/{id}/close
    [HttpPatch("{id}/close")]
    [Authorize(Roles = "Admin,ClientManager,Coordinator")]
    public async Task<IActionResult> Close(int id)
    {
        try
        {
            await _briefService.CloseAsync(id);
            return NoContent();
        }
        catch (KeyNotFoundException)
        {
            return NotFound();
        }
    }

    // PATCH /api/v1/briefs/{id}/send-to-client
    [HttpPatch("{id}/send-to-client")]
    [Authorize(Roles = "Admin,ClientManager,Coordinator")]
    public async Task<IActionResult> SendToClient(int id, [FromBody] bool isSent)
    {
        try
        {
            await _briefService.SendToClientAsync(id, isSent);
            return NoContent();
        }
        catch (KeyNotFoundException)
        {
            return NotFound();
        }
    }

    // DELETE /api/v1/briefs/{id}
    [HttpDelete("{id}")]
    [Authorize(Roles = "Admin,ClientManager,Coordinator")]
    public async Task<IActionResult> Delete(int id)
    {
        try
        {
            await _briefService.DeleteAsync(id);
            return NoContent();
        }
        catch (KeyNotFoundException)
        {
            return NotFound();
        }
    }

    // ─── PROJE TAKIM YÖNETİMİ ────────────────────────────────────────────────

    [HttpPost("{id}/team")]
    [Authorize(Roles = "Admin,ClientManager,Coordinator")]
    public async Task<IActionResult> AddTeamMember(int id, [FromBody] AddTeamMemberRequest req)
    {
        try
        {
            await _briefService.AddTeamMemberAsync(id, req);
            return Ok();
        }
        catch (InvalidOperationException ex)
        {
            return Conflict(new { message = ex.Message });
        }
    }

    [HttpDelete("{id}/team/{userId}")]
    [Authorize(Roles = "Admin,ClientManager,Coordinator")]
    public async Task<IActionResult> RemoveTeamMember(int id, int userId)
    {
        try
        {
            await _briefService.RemoveTeamMemberAsync(id, userId);
            return NoContent();
        }
        catch (KeyNotFoundException)
        {
            return NotFound();
        }
    }

    [HttpPatch("{id}/team/complete")]
    public async Task<IActionResult> CompleteMyWork(int id)
    {
        try
        {
            await _briefService.CompleteMyWorkAsync(id, CurrentUserId);
            return NoContent();
        }
        catch (KeyNotFoundException)
        {
            return NotFound();
        }
    }

    // ─── REVİZE YÖNETİMİ ────────────────────────────────────────────────────

    [HttpPost("{id}/revisions")]
    [Authorize(Roles = "Admin,ClientManager,Coordinator")]
    public async Task<IActionResult> AddRevision(int id, [FromBody] AddRevisionRequest req)
    {
        try
        {
            await _briefService.AddRevisionAsync(id, req, CurrentUserId);
            return Ok();
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }
    [HttpDelete("{id}/revisions/{revisionId}")]
    [Authorize(Roles = "Admin,ClientManager,Coordinator")]
    public async Task<IActionResult> DeleteRevision(int id, int revisionId)
    {
        try
        {
            await _briefService.DeleteRevisionAsync(id, revisionId);
            return NoContent();
        }
        catch (KeyNotFoundException)
        {
            return NotFound();
        }
    }


    // ─── GÖREV YÖNETİMİ ─────────────────────────────────────────────────────

    [HttpPost("{id}/tasks")]
    public async Task<IActionResult> AddTask(int id, [FromBody] AddBriefTaskRequest req)
    {
        try
        {
            await _briefService.AddTaskAsync(id, req);
            return Ok();
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    [HttpPatch("{id}/tasks/{taskId}/toggle")]
    public async Task<IActionResult> ToggleTask(int id, int taskId)
    {
        try
        {
            var isCompleted = await _briefService.ToggleTaskAsync(id, taskId);
            return Ok(new { isCompleted });
        }
        catch (KeyNotFoundException)
        {
            return NotFound();
        }
    }

    [HttpPost("{id}/tasks/{taskId}/assignees")]
    public async Task<IActionResult> AssignUserToTask(int id, int taskId, [FromBody] AssignUserToTaskRequest req)
    {
        try
        {
            await _briefService.AssignUserToTaskAsync(id, taskId, req);
            return Ok();
        }
        catch (KeyNotFoundException)
        {
            return NotFound();
        }
        catch (InvalidOperationException ex)
        {
            return Conflict(new { message = ex.Message });
        }
    }

    // ─── YORUM ───────────────────────────────────────────────────────────────

    [HttpPost("{id}/comments")]
    public async Task<IActionResult> AddComment(int id, [FromBody] AddCommentRequest req)
    {
        try
        {
            await _briefService.AddCommentAsync(id, req, CurrentUserId);
            return Ok();
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    // ─── YARATİCİ FİKİR ─────────────────────────────────────────────────────

    [HttpPost("{id}/creative-ideas")]
    public async Task<IActionResult> AddCreativeIdea(int id, [FromBody] AddCreativeIdeaRequest req)
    {
        try
        {
            await _briefService.AddCreativeIdeaAsync(id, req, CurrentUserId);
            return Ok();
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    // ─── METİN YAZARI ALANI ──────────────────────────────────────────────────

    [HttpPatch("{id}/copywriting")]
    public async Task<IActionResult> UpdateCopywritingText(int id, [FromBody] UpdateCopywritingTextRequest req)
    {
        try
        {
            await _briefService.UpdateCopywritingTextAsync(id, req.Text);
            return NoContent();
        }
        catch (KeyNotFoundException)
        {
            return NotFound();
        }
    }

    [HttpPost("ai-assist")]
    public async Task<ActionResult<AiAssistResponse>> GetAiSuggestion([FromBody] AiAssistRequest req)
    {
        try
        {
            var suggestedText = await _briefService.GetAiSuggestionAsync(req.Text, req.Actions);
            return Ok(new AiAssistResponse(suggestedText));
        }
        catch (Exception ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }
}
